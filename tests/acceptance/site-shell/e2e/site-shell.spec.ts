import { createServer, type Server } from "node:http";
import { createSign, generateKeyPairSync } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";

// Stand-in identity provider on :9181 (see tests/acceptance/README.md): discovery document, keys,
// and a token it signs itself. The browser is signed in by storing that token as oidc-client-ts
// stores a session, so no password or redirect is involved.
const ISSUER = "http://localhost:9181";
const CLIENT_ID = "acceptance";
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const KID = "site-shell-key";

const b64 = (v: Buffer | string) => Buffer.from(v).toString("base64url");
function signToken(roles: string[]): string {
  const now = Math.floor(Date.now() / 1000);
  const head = b64(JSON.stringify({ alg: "RS256", typ: "JWT", kid: KID }));
  const body = b64(
    JSON.stringify({
      iss: ISSUER,
      aud: CLIENT_ID,
      sub: "site-shell-user",
      name: "Site Shell",
      roles,
      iat: now,
      exp: now + 3600,
    }),
  );
  const sig = createSign("RSA-SHA256").update(`${head}.${body}`).sign(privateKey);
  return `${head}.${body}.${b64(sig)}`;
}

let idp: Server;
test.beforeAll(async () => {
  const jwk = { ...publicKey.export({ format: "jwk" }), kid: KID, use: "sig", alg: "RS256" };
  idp = createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Content-Type", "application/json");
    if (req.url?.startsWith("/.well-known/openid-configuration")) {
      res.end(
        JSON.stringify({
          issuer: ISSUER,
          authorization_endpoint: `${ISSUER}/authorize`,
          token_endpoint: `${ISSUER}/token`,
          jwks_uri: `${ISSUER}/keys`,
          response_types_supported: ["code"],
          subject_types_supported: ["public"],
          id_token_signing_alg_values_supported: ["RS256"],
        }),
      );
    } else if (req.url?.startsWith("/keys")) {
      res.end(JSON.stringify({ keys: [jwk] }));
    } else {
      res.statusCode = 404;
      res.end("{}");
    }
  });
  await new Promise<void>((ok) => idp.listen(9181, ok));
});
test.afterAll(async () => {
  await new Promise((ok) => idp.close(ok));
});

async function signedIn(page: Page): Promise<void> {
  const token = signToken(["Admin"]);
  const user = {
    id_token: token,
    access_token: token,
    token_type: "Bearer",
    scope: "openid profile",
    profile: { sub: "site-shell-user", iss: ISSUER, aud: CLIENT_ID },
    expires_at: Math.floor(Date.now() / 1000) + 3600,
  };
  await page.addInitScript(
    ([key, value]) => sessionStorage.setItem(key, value),
    [`oidc.user:${ISSUER}:${CLIENT_ID}`, JSON.stringify(user)] as const,
  );
}

const AREAS = [
  { name: /record a time entry/i },
  { name: /review entries/i },
];

/** The landing page's links to the primary areas, found inside the main content. */
const mainLinks = (page: Page, name: RegExp) =>
  page.getByRole("main").getByRole("link", { name });

test.describe("site-shell", () => {
  test.beforeEach(async ({ page }) => {
    await signedIn(page);
  });

  // case: CGNZ92-C-0001@v1
  test("CGNZ92-C-0001 root route shows landing page with links to every primary area", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("main")).toBeVisible();
    for (const area of AREAS) {
      const link = mainLinks(page, area.name).first();
      await expect(link).toBeVisible();
      await expect(link).toBeEnabled();
    }
  });

  // case: CGNZ92-C-0002@v1
  test("CGNZ92-C-0002 landing page renders a link per primary area with name and href", async ({
    page,
  }) => {
    await page.goto("/");
    const links = page.getByRole("main").getByRole("link");
    for (const area of AREAS) {
      const link = links.filter({ hasText: area.name }).first();
      await expect(link).toBeVisible();
      const href = await link.getAttribute("href");
      expect(href, "each area link has a real href").toMatch(/^\/\S+/);
    }
    // One link per area: no area is linked twice.
    for (const area of AREAS) {
      await expect(links.filter({ hasText: area.name })).toHaveCount(1);
    }
  });

  // case: CGNZ92-C-0003@v1
  test("CGNZ92-C-0003 global navigation with a link to the landing page is on every page", async ({
    page,
  }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation").first();
    const targets = [...AREAS.map((a) => a.name)];
    const urls = ["/"];
    for (const name of targets) {
      await page.goto("/");
      await page.getByRole("navigation").first().getByRole("link", { name }).click();
      urls.push(page.url());
    }
    for (const url of urls) {
      await page.goto(url);
      const navigation = page.getByRole("navigation").first();
      await expect(navigation).toBeVisible();
      await navigation.getByRole("link", { name: /home|landing/i }).first().click();
      await expect(page).toHaveURL(/\/$/);
      await expect(page.getByRole("main")).toBeVisible();
    }
    await expect(nav).toBeVisible();
  });

  // case: CGNZ92-C-0004@v1
  test("CGNZ92-C-0004 page content renders inside shared header, navigation and footer", async ({
    page,
  }) => {
    const urls = ["/"];
    for (const area of AREAS) {
      await page.goto("/");
      await page.getByRole("navigation").first().getByRole("link", { name: area.name }).click();
      urls.push(page.url());
    }
    for (const url of urls) {
      await page.goto(url);
      await expect(page.getByRole("banner")).toHaveCount(1);
      await expect(page.getByRole("navigation").first()).toBeVisible();
      await expect(page.getByRole("contentinfo")).toHaveCount(1);
      const main = page.getByRole("main");
      await expect(main).toBeVisible();
      const [h, m, f] = await Promise.all([
        page.getByRole("banner").boundingBox(),
        main.boundingBox(),
        page.getByRole("contentinfo").boundingBox(),
      ]);
      expect(h && m && f).toBeTruthy();
      expect(m!.y).toBeGreaterThanOrEqual(h!.y + h!.height - 1);
      expect(f!.y).toBeGreaterThanOrEqual(m!.y + m!.height - 1);
    }
  });

  // case: CGNZ92-C-0005@v1
  test("CGNZ92-C-0005 page with no data renders the shared empty frame", async ({ page }) => {
    await page.route("**/api/**", (route) => {
      const url = route.request().url();
      if (url.includes("/api/auth-config")) return route.fallback();
      return route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
    });
    await page.goto("/");
    await page.getByRole("navigation").first().getByRole("link", { name: AREAS[1]!.name }).click();
    await expect(page.getByTestId("empty-frame")).toBeVisible();
  });

  // case: CGNZ92-C-0006@v1
  test("CGNZ92-C-0006 failed page load renders the shared error frame with retry", async ({
    page,
  }) => {
    let failing = true;
    await page.route("**/api/**", (route) => {
      const url = route.request().url();
      if (url.includes("/api/auth-config")) return route.fallback();
      if (failing) return route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
      return route.fulfill({ status: 200, contentType: "application/json", body: "[]" });
    });
    await page.goto("/");
    await page.getByRole("navigation").first().getByRole("link", { name: AREAS[1]!.name }).click();
    const frame = page.getByTestId("error-frame");
    await expect(frame).toBeVisible({ timeout: 20_000 });
    const retry = frame.getByRole("button", { name: /retry/i });
    await expect(retry).toBeVisible();
    failing = false;
    await retry.click();
    await expect(frame).toBeHidden();
  });
});
