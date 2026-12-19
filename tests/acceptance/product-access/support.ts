import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { createSign, generateKeyPairSync, randomBytes } from "node:crypto";

// Shared helpers of the product-access acceptance specs (not a spec itself).
// Endpoint paths assumed (the specification names none beyond POST /api/time-entries):
//   GET /api/time-entries (own entries), GET /api/time-entries/all (Admin only),
//   POST /api/weeks/lock {date} (Admin only).

export const ISSUER = "http://localhost:9181";
const b64 = (v: Buffer | string) => Buffer.from(v).toString("base64url");

function keyring(kid: string) {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  return {
    kid,
    jwk: { ...publicKey.export({ format: "jwk" }), kid, alg: "RS256", use: "sig" },
    sign(claims: object): string {
      const header = b64(JSON.stringify({ alg: "RS256", typ: "JWT", kid }));
      const payload = b64(JSON.stringify(claims));
      const sig = createSign("RSA-SHA256").update(`${header}.${payload}`).sign(privateKey);
      return `${header}.${payload}.${b64(sig)}`;
    },
  };
}

const own = keyring(`product-access-${randomBytes(4).toString("hex")}`);
const foreign = keyring(`foreign-${randomBytes(4).toString("hex")}`);

export function signToken(sub: string, role: "Admin" | "Reader"): string {
  const now = Math.floor(Date.now() / 1000);
  return own.sign({ iss: ISSUER, aud: "acceptance", sub, name: sub, roles: [role], iat: now, exp: now + 3600 });
}

/** A token of another tenant: another issuer and another key, with the audience and role the app expects. */
export function foreignToken(): string {
  const now = Math.floor(Date.now() / 1000);
  return foreign.sign({
    iss: "http://localhost:9999/other-tenant",
    aud: "acceptance",
    sub: "outsider",
    roles: ["Admin"],
    iat: now,
    exp: now + 3600,
  });
}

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

export const startProvider = () =>
  serve(9181, (req, res) => {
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
      res.end(JSON.stringify({ keys: [own.jwk] }));
    } else if (req.url?.startsWith("/authorize")) {
      res.setHeader("content-type", "text/html");
      res.end("<html><body>sign in</body></html>");
    } else {
      res.statusCode = 404;
      res.end("{}");
    }
  });

/** Accepts every Notification call, so saving an entry never waits on it. */
export const startNotification = () =>
  serve(9183, (_req, res) => {
    res.statusCode = 202;
    res.end("{}");
  });

/** A Holidays stand-in with no holidays. */
export const startHolidays = () =>
  serve(9182, (_req, res) => {
    res.setHeader("content-type", "application/json");
    res.end("[]");
  });

export const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

export function rowsOf(body: unknown): Record<string, unknown>[] {
  if (Array.isArray(body)) return body as Record<string, unknown>[];
  const o = body as Record<string, unknown>;
  for (const key of ["content", "items", "entries", "data", "rows"]) {
    if (Array.isArray(o[key])) return o[key] as Record<string, unknown>[];
  }
  return [];
}
