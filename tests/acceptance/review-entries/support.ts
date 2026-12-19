import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { createSign, generateKeyPairSync, randomBytes } from "node:crypto";
import type { APIRequestContext } from "@playwright/test";

// Shared helpers of the review-entries acceptance specs (not a spec itself).
//
// Endpoint paths the specs assume, since the specification names none beyond POST /api/time-entries:
//   POST /api/time-entries            {entryDate, hours, note}  add an entry
//   PUT  /api/time-entries/{id}                                 any attempt to change an entry
//   GET  /api/time-entries            the signed-in user's entries, newest first, paged
//   GET  /api/time-entries/all        every user's entries (Admin only)
//   GET  /api/daily-totals            totals per day from the view, plus holidays and a flag
//   POST /api/weeks/lock              {date}  Admin only, locks the Monday-to-Sunday week of date
// The profile country claim is named `country`.

export const ISSUER = "http://localhost:9181";
export const HOLIDAYS_PORT = 9182;
export const NOTIFICATION_PORT = 9183;

const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const KID = `review-entries-${randomBytes(4).toString("hex")}`;
const b64 = (v: Buffer | string) => Buffer.from(v).toString("base64url");

export function signToken(sub: string, role: "Admin" | "Reader", claims: object = {}): string {
  const now = Math.floor(Date.now() / 1000);
  const header = b64(JSON.stringify({ alg: "RS256", typ: "JWT", kid: KID }));
  const payload = b64(
    JSON.stringify({
      iss: ISSUER,
      aud: "acceptance",
      sub,
      name: sub,
      roles: [role],
      iat: now,
      exp: now + 3600,
      ...claims,
    }),
  );
  const sig = createSign("RSA-SHA256").update(`${header}.${payload}`).sign(privateKey);
  return `${header}.${payload}.${b64(sig)}`;
}

/**
 * Starts a stand-in on a fixed port. Another spec file's worker may hold the port (the identity
 * provider is always 9181), so a taken port is retried until it is released.
 */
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

export const stop = (server: Server) => new Promise((ok) => server.close(ok));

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

/** A Notification stand-in that accepts every call, so saving an entry never waits on it. */
export function startNotification(): Promise<Server> {
  return serve(NOTIFICATION_PORT, (_req, res) => {
    res.statusCode = 202;
    res.end("{}");
  });
}

export type HolidayMode = { kind: "ok"; date: string; name: string } | { kind: "down" };

/** A Holidays stand-in that records each request path and answers as the spec sets it. */
export function startHolidays() {
  const state = { mode: { kind: "ok", date: "2026-05-06", name: "Review Test Holiday" } as HolidayMode, requests: [] as string[] };
  const handler = (req: IncomingMessage, res: ServerResponse) => {
    state.requests.push(req.url ?? "");
    res.setHeader("content-type", "application/json");
    if (state.mode.kind === "down") {
      res.statusCode = 500;
      res.end("{}");
      return;
    }
    const m = /PublicHolidays\/(\d{4})\/([A-Za-z]{2})/.exec(req.url ?? "");
    const holiday = state.mode;
    const list =
      m && holiday.date.startsWith(m[1] as string)
        ? [
            {
              date: holiday.date,
              localName: holiday.name,
              name: holiday.name,
              countryCode: (m[2] as string).toUpperCase(),
              fixed: false,
              global: true,
              counties: null,
              launchYear: null,
              types: ["Public"],
            },
          ]
        : [];
    res.end(JSON.stringify(list));
  };
  return { state, start: () => serve(HOLIDAYS_PORT, handler) };
}

export const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

export function addEntry(
  request: APIRequestContext,
  token: string,
  entryDate: string,
  hours: number,
  note = "acceptance entry",
) {
  return request.post("/api/time-entries", {
    headers: auth(token),
    data: { entryDate, date: entryDate, hours, note },
  });
}

export async function ownEntries(
  request: APIRequestContext,
  token: string,
  query = "",
): Promise<Record<string, unknown>[]> {
  const res = await request.get(`/api/time-entries${query}`, { headers: auth(token) });
  if (!res.ok()) throw new Error(`own entries answered ${res.status()}`);
  return rowsOf(await res.json());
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

export const dateOf = (row: Record<string, unknown>) => String(row.entryDate ?? row.date ?? "");

export function lockWeek(request: APIRequestContext, token: string, date: string) {
  return request.post("/api/weeks/lock", { headers: auth(token), data: { date } });
}

/** The daily total for a date anywhere in a totals response: an object holding the date and hours. */
export function totalFor(body: unknown, date: string): number | undefined {
  const walk = (node: unknown): number | undefined => {
    if (Array.isArray(node)) {
      for (const n of node) {
        const found = walk(n);
        if (found !== undefined) return found;
      }
    } else if (node && typeof node === "object") {
      const o = node as Record<string, unknown>;
      if (Object.values(o).includes(date)) {
        for (const key of ["hours", "totalHours", "total", "sum"]) {
          if (typeof o[key] === "number") return o[key] as number;
        }
      }
      for (const [k, v] of Object.entries(o)) {
        if (/holiday/i.test(k)) continue;
        const found = walk(v);
        if (found !== undefined) return found;
      }
    }
    return undefined;
  };
  return walk(body);
}

/** The part of a totals response that concerns holidays (any property whose name has "holiday"). */
export function holidayPart(body: unknown): string {
  const parts: string[] = [];
  const walk = (node: unknown) => {
    if (Array.isArray(node)) node.forEach(walk);
    else if (node && typeof node === "object") {
      for (const [k, v] of Object.entries(node as object)) {
        if (/holiday/i.test(k)) parts.push(JSON.stringify(v));
        else walk(v);
      }
    }
  };
  walk(body);
  return parts.join(" ");
}

export function totals(request: APIRequestContext, token: string) {
  return request.get("/api/daily-totals?from=2026-01-01&to=2026-12-31", { headers: auth(token) });
}
