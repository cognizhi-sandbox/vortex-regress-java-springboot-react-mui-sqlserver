import { createHash, generateKeyPairSync, randomBytes, sign } from "node:crypto";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";

// A stand-in OpenID Connect provider on the acceptance profile's issuer port. It serves discovery
// and keys, signs its own tokens (audience "acceptance", roles in the "roles" claim) and, for a
// browser sign-in, answers /authorize and /token with the identity set by `identity`.
export const ISSUER = "http://localhost:9181";

export type Role = "Admin" | "Reader";
export interface Who {
  sub: string;
  name: string;
  role: Role;
  country?: string;
}

const b64 = (b: Buffer | string) => Buffer.from(b).toString("base64url");

export class Idp {
  private server?: Server;
  private readonly keys = generateKeyPairSync("rsa", { modulusLength: 2048 });
  private readonly otherKeys = generateKeyPairSync("rsa", { modulusLength: 2048 });
  private readonly codes = new Map<string, { who: Who; nonce: string; clientId: string }>();
  /** who the next browser sign-in signs in as */
  identity: Who = { sub: "browser-user", name: "Browser User", role: "Reader" };

  private jwt(claims: Record<string, unknown>, forged = false): string {
    const header = b64(JSON.stringify({ alg: "RS256", typ: "JWT", kid: "acc-1" }));
    const payload = b64(JSON.stringify(claims));
    const key = forged ? this.otherKeys.privateKey : this.keys.privateKey;
    return `${header}.${payload}.${sign("RSA-SHA256", Buffer.from(`${header}.${payload}`), key).toString("base64url")}`;
  }

  accessToken(who: Who): string {
    const now = Math.floor(Date.now() / 1000);
    const claims: Record<string, unknown> = {
      iss: ISSUER,
      aud: "acceptance",
      sub: who.sub,
      name: who.name,
      preferred_username: who.name,
      roles: [who.role],
      iat: now,
      exp: now + 3600,
    };
    if (who.country) claims.country = who.country;
    return this.jwt(claims);
  }

  private idToken(who: Who, clientId: string, nonce: string): string {
    const now = Math.floor(Date.now() / 1000);
    const claims: Record<string, unknown> = {
      iss: ISSUER,
      aud: clientId,
      sub: who.sub,
      name: who.name,
      roles: [who.role],
      nonce,
      iat: now,
      exp: now + 3600,
    };
    if (who.country) claims.country = who.country;
    return this.jwt(claims);
  }

  async start(): Promise<void> {
    this.server = createServer((req, res) => void this.handle(req, res));
    await new Promise<void>((ok, bad) => {
      this.server!.once("error", bad);
      this.server!.listen(9181, "127.0.0.1", ok);
    });
  }

  async stop(): Promise<void> {
    await new Promise<void>((ok) => (this.server ? this.server.close(() => ok()) : ok()));
  }

  private async handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const url = new URL(req.url ?? "/", ISSUER);
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "*");
    if (req.method === "OPTIONS") {
      res.writeHead(204).end();
      return;
    }
    const json = (body: unknown) => {
      res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(body));
    };
    if (url.pathname === "/.well-known/openid-configuration") {
      json({
        issuer: ISSUER,
        authorization_endpoint: `${ISSUER}/authorize`,
        token_endpoint: `${ISSUER}/token`,
        jwks_uri: `${ISSUER}/keys`,
        userinfo_endpoint: `${ISSUER}/userinfo`,
        response_types_supported: ["code"],
        subject_types_supported: ["public"],
        id_token_signing_alg_values_supported: ["RS256"],
        code_challenge_methods_supported: ["S256"],
      });
    } else if (url.pathname === "/keys") {
      const jwk = this.keys.publicKey.export({ format: "jwk" });
      json({ keys: [{ ...jwk, kid: "acc-1", alg: "RS256", use: "sig" }] });
    } else if (url.pathname === "/authorize") {
      const code = randomBytes(8).toString("hex");
      this.codes.set(code, {
        who: this.identity,
        nonce: url.searchParams.get("nonce") ?? "",
        clientId: url.searchParams.get("client_id") ?? "acceptance",
      });
      const back = new URL(url.searchParams.get("redirect_uri") ?? "/");
      back.searchParams.set("code", code);
      back.searchParams.set("state", url.searchParams.get("state") ?? "");
      res.writeHead(302, { Location: back.toString() }).end();
    } else if (url.pathname === "/token") {
      const chunks: Buffer[] = [];
      for await (const c of req) chunks.push(c as Buffer);
      const form = new URLSearchParams(Buffer.concat(chunks).toString());
      const entry = this.codes.get(form.get("code") ?? "");
      if (!entry) {
        res.writeHead(400, { "Content-Type": "application/json" }).end('{"error":"invalid_grant"}');
        return;
      }
      json({
        access_token: this.accessToken(entry.who),
        id_token: this.idToken(entry.who, entry.clientId, entry.nonce),
        token_type: "Bearer",
        expires_in: 3600,
        scope: "openid profile",
      });
    } else if (url.pathname === "/userinfo") {
      json({ sub: this.identity.sub, name: this.identity.name });
    } else {
      res.writeHead(404).end();
    }
  }
}

export const unique = (prefix: string) => `${prefix}-${createHash("sha1").update(randomBytes(8)).digest("hex").slice(0, 8)}`;
