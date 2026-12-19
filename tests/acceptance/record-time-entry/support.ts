import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { createSign, generateKeyPairSync, randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import type { APIRequestContext } from "@playwright/test";

// Shared helpers of the record-time-entry acceptance specs (not a spec itself).
//
// Endpoint paths the specs assume, since the specification names only the first:
//   POST /api/time-entries       {entryDate, hours, note}  save an entry; the answer holds its id
//   GET  /api/time-entries       the signed-in user's entries (a bare array or a page object)
//   PUT, PATCH, DELETE /api/time-entries/{id}               must not exist
// The Notification stand-in listens on 9183, as the other capabilities' specs assume.

export const ISSUER = "http://localhost:9181";
export const NOTIFICATION_PORT = 9183;

const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const KID = `record-time-entry-${randomBytes(4).toString("hex")}`;
const b64 = (v: Buffer | string) => Buffer.from(v).toString("base64url");

export function signToken(sub: string, role: "Admin" | "Reader" = "Reader"): string {
  const now = Math.floor(Date.now() / 1000);
  const header = b64(JSON.stringify({ alg: "RS256", typ: "JWT", kid: KID }));
  const payload = b64(
    JSON.stringify({ iss: ISSUER, aud: "acceptance", sub, name: sub, roles: [role], iat: now, exp: now + 3600 }),
  );
  const sig = createSign("RSA-SHA256").update(`${header}.${payload}`).sign(privateKey);
  return `${header}.${payload}.${b64(sig)}`;
}

/** Starts a stand-in on a fixed port, retrying while another spec file's worker holds it. */
export async function serve(
  port: number,
  handler: (req: IncomingMessage, res: ServerResponse) => void,
): Promise<Server> {
  const deadline = Date.now() + 240_000;
  for (;;) {
    const server = createServer(handler);
    try {
      await new Promise<void>((ok, bad) => {
        server.once("error", bad);
        server.listen(port, "127.0.0.1", () => {
          server.off("error", bad);
          ok();
        });
      });
      return server;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "EADDRINUSE" || Date.now() > deadline) throw e;
      await new Promise((r) => setTimeout(r, 500));
    }
  }
}

export const stop = (server: Server) =>
  new Promise((ok) => {
    server.closeAllConnections();
    server.close(ok);
  });

export function startProvider(): Promise<Server> {
  return serve(9181, (req, res) => {
    res.setHeader("content-type", "application/json");
    if (req.url?.startsWith("/.well-known/openid-configuration")) {
      res.end(
        JSON.stringify({
          issuer: ISSUER,
          jwks_uri: `${ISSUER}/keys`,
          authorization_endpoint: `${ISSUER}/authorize`,
          token_endpoint: `${ISSUER}/token`,
          response_types_supported: ["code"],
          subject_types_supported: ["public"],
          id_token_signing_alg_values_supported: ["RS256"],
        }),
      );
    } else if (req.url?.startsWith("/keys")) {
      res.end(
        JSON.stringify({
          keys: [{ ...publicKey.export({ format: "jwk" }), kid: KID, alg: "RS256", use: "sig" }],
        }),
      );
    } else {
      res.statusCode = 404;
      res.end("{}");
    }
  });
}

export type NotificationMode = { kind: "ok" } | { kind: "fail" } | { kind: "slow"; ms: number };
export type NotificationCall = { method: string; url: string; contentType: string; body: string };

/** A Notification stand-in that records each request and answers as the spec sets it. */
export function startNotification() {
  const state = { mode: { kind: "ok" } as NotificationMode, requests: [] as NotificationCall[] };
  const handler = (req: IncomingMessage, res: ServerResponse) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      state.requests.push({
        method: req.method ?? "",
        url: req.url ?? "",
        contentType: String(req.headers["content-type"] ?? ""),
        body: Buffer.concat(chunks).toString("utf8"),
      });
      res.setHeader("content-type", "application/json");
      const mode = state.mode;
      if (mode.kind === "fail") {
        res.statusCode = 500;
        res.end("{}");
      } else if (mode.kind === "slow") {
        setTimeout(() => {
          if (!res.writableEnded) {
            res.statusCode = 202;
            res.end("{}");
          }
        }, mode.ms);
      } else {
        res.statusCode = 202;
        res.end("{}");
      }
    });
  };
  return { state, start: () => serve(NOTIFICATION_PORT, handler) };
}

export const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

export function saveEntry(
  request: APIRequestContext,
  token: string,
  entryDate: string,
  hours: number,
  note = "acceptance entry",
) {
  return request.post("/api/time-entries", {
    headers: auth(token),
    data: { entryDate, date: entryDate, hours, note },
    timeout: 90_000,
  });
}

/** The rows of a list response, whether it is a bare array or a page object. */
export function rowsOf(body: unknown): Record<string, unknown>[] {
  if (Array.isArray(body)) return body as Record<string, unknown>[];
  const o = body as Record<string, unknown>;
  for (const key of ["content", "items", "entries", "data", "rows"]) {
    if (Array.isArray(o[key])) return o[key] as Record<string, unknown>[];
  }
  return [];
}

export async function ownEntries(
  request: APIRequestContext,
  token: string,
): Promise<Record<string, unknown>[]> {
  const res = await request.get("/api/time-entries?size=100", { headers: auth(token) });
  if (!res.ok()) throw new Error(`own entries answered ${res.status()}`);
  return rowsOf(await res.json());
}

export const dateOf = (row: Record<string, unknown>) => String(row.entryDate ?? row.date ?? "");

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const today = () => iso(new Date());
export const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return iso(d);
};

/** The backend's console log so far. */
export const logText = () => readFileSync(process.env.ACCEPTANCE_BACKEND_LOG as string, "utf8");

// Java source for a program that inserts one row into time_entry with plain SQL, a path other
// than the API. The application keeps its tables in a throwaway schema (t_ and 16 hex digits):
// the newest one that holds time_entry is the running application's.
const SQL_INSERT = `import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;

public class SqlInsert {
  public static void main(String[] a) throws Exception {
    try (Connection c =
        DriverManager.getConnection(
            System.getenv("DATABASE_URL"),
            System.getenv("DATABASE_USER"),
            System.getenv("DATABASE_PASSWORD"))) {
      String schema = null;
      try (Statement s = c.createStatement();
          ResultSet r =
              s.executeQuery(
                  "select top 1 sc.name from sys.tables t join sys.schemas sc on sc.schema_id = t.schema_id"
                      + " where t.name = 'time_entry' and sc.name like 't[_]%' order by t.create_date desc")) {
        if (r.next()) schema = r.getString(1);
      }
      if (schema == null) throw new IllegalStateException("no time_entry table found");
      String sql =
          "insert into [" + schema + "].time_entry (user_id, entry_date, hours, note, created_at)"
              + " values (?, ?, ?, ?, sysutcdatetime())";
      try (PreparedStatement p = c.prepareStatement(sql)) {
        p.setString(1, a[0]);
        p.setString(2, a[1]);
        p.setBigDecimal(3, new java.math.BigDecimal(a[2]));
        p.setString(4, a[3]);
        p.executeUpdate();
      }
    }
  }
}
`;

/**
 * Inserts an entry with plain SQL, not through the API (java runs the program above with the
 * backend's own SQL Server driver, from the local Maven repository, on DATABASE_URL).
 */
export function insertEntryBySql(userId: string, entryDate: string, hours: number, note: string) {
  const jar = join(
    homedir(),
    ".m2/repository/com/microsoft/sqlserver/mssql-jdbc/13.6.2.jre11/mssql-jdbc-13.6.2.jre11.jar",
  );
  const dir = mkdtempSync(join(tmpdir(), "rte-sql-"));
  const file = join(dir, "SqlInsert.java");
  writeFileSync(file, SQL_INSERT);
  try {
    execFileSync("java", ["-cp", jar, file, userId, entryDate, String(hours), note], { stdio: "pipe" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
