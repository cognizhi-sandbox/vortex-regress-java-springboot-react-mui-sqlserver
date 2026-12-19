import { createServer, type Server } from "node:http";
import { createSign, generateKeyPairSync } from "node:crypto";
import { expect, test, type Page, type Route } from "@playwright/test";

// One spec file for the capability: the identity-provider stand-in listens on a fixed port (9181),
// so two files running in parallel workers would collide.
const ISSUER = "http://localhost:9181";
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const KID = "site-shell-key";

const b64 = (v: Buffer | string) => Buffer.from(v).toString("base64url");

function signToken(role: string): string {
  const now = Math.floor(Date.now() / 1000);
  const header = b64(JSON.stringify({ alg: "RS256", typ: "JWT", kid: KID }));
  const payload = b64(
    JSON.stringify({
      iss: ISSUER,
      aud: "acceptance",
      sub: "site-shell-user",
      name: "Site Shell",
      roles: [role],
      iat: now,
      exp: now + 3600,
    }),
  );
  const sig = createSign("RSA-SHA256").update(`${header}.${payload}`).sign(privateKey);
  return `${header}.${payload}.${b64(sig)}`;
}

let provider: Server;

test.beforeAll(async () => {
  provider = createServer((req, res) => {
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
  await new Promise<void>((ok) => provider.listen(9181, "127.0.0.1", ok));
});

test.afterAll(async () => {
  await new Promise((ok) => provider.close(ok));
});

/** Signs the browser in as a Reader by placing the user where oidc-client-ts keeps it. */
async function signedIn(page: Page): Promise<void> {
  const res = await page.request.get("/api/auth-config");
  const cfg = (await res.json()) as { authority: string; clientId: string; scope: string };
  const token = signToken("Reader");
  const user = {
    id_token: token,
    access_token: token,
    token_type: "Bearer",
    scope: cfg.scope,
    profile: { sub: "site-shell-user", name: "Site Shell" },
    expires_at: Math.floor(Date.now() / 1000) + 3600,
  };
  await page.addInitScript(
    ([key, value]) => sessionStorage.setItem(key, value),
    [`oidc.user:${cfg.authority}:${cfg.clientId}`, JSON.stringify(user)] as const,
  );
}

const RECORD = /record a time entry/i;
const REVIEW = /review entries/i;

/** The paths of the record and review pages, read from the landing page's own links. */
async function areaPaths(page: Page): Promise<string[]> {
  await page.goto("/");
  const main = page.getByRole("main");
  const paths: string[] = [];
  for (const name of [RECORD, REVIEW]) {
    const href = await main.getByRole("link", { name }).first().getAttribute("href");
    expect(href).toBeTruthy();
    paths.push(href as string);
  }
  return paths;
}

// case: CGNZ92-C-0001@v1
test("CGNZ92-C-0001 root route shows landing page with links to every primary area", async ({
  page,
}) => {
  await signedIn(page);
  await page.goto("/");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading").first()).toBeVisible();
  for (const name of [RECORD, REVIEW]) {
    const link = main.getByRole("link", { name }).first();
    await expect(link).toBeVisible();
    await expect(link).toBeEnabled();
  }
  // Product access is the third primary area.
  expect(await main.getByRole("link").count()).toBeGreaterThanOrEqual(3);
});

// case: CGNZ92-C-0002@v1
test("CGNZ92-C-0002 landing page renders a link per primary area with name and href", async ({
  page,
}) => {
  await signedIn(page);
  await page.goto("/");
  const main = page.getByRole("main");
  // Every link on the page has a name and a root-relative target other than the root itself.
  const links = main.getByRole("link");
  const count = await links.count();
  for (let i = 0; i < count; i++) {
    const link = links.nth(i);
    expect(((await link.textContent()) ?? "").trim().length).toBeGreaterThan(0);
    expect((await link.getAttribute("href")) ?? "").toMatch(/^\/.+/);
  }
  // Each named area has exactly one link, with the area's own target.
  const hrefs: string[] = [];
  for (const [name, expected] of [
    [RECORD, "/record"],
    [REVIEW, undefined],
  ] as const) {
    const link = main.getByRole("link", { name });
    await expect(link).toHaveCount(1);
    const href = (await link.getAttribute("href")) as string;
    if (expected) expect(href).toBe(expected);
    hrefs.push(href);
  }
  expect(new Set(hrefs).size).toBe(hrefs.length);
  // The link's target is the page it opens.
  for (const [name, href] of [
    [RECORD, hrefs[0]],
    [REVIEW, hrefs[1]],
  ] as const) {
    await page.goto("/");
    await main.getByRole("link", { name }).click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(page.getByRole("main").getByRole("heading").first()).toBeVisible();
  }
});

// case: CGNZ92-C-0003@v1
test("CGNZ92-C-0003 global navigation with a link to the landing page on every page", async ({
  page,
}) => {
  await signedIn(page);
  const [record, review] = await areaPaths(page);
  for (const path of ["/", record, review]) {
    await page.goto(path);
    const nav = page.getByRole("navigation").first();
    await expect(nav).toBeVisible();
    const home = nav.getByRole("link", { name: /^home$/i });
    await expect(home).toHaveCount(1);
    await expect(home).toHaveAttribute("href", /^\/$/);
    if (path !== "/") {
      await home.click();
      await expect(page).toHaveURL(/\/$/);
      await expect(page.getByRole("main").getByRole("link", { name: RECORD }).first()).toBeVisible();
    }
  }
});

// case: CGNZ92-C-0004@v1
test("CGNZ92-C-0004 page content renders inside the shared header, navigation and footer", async ({
  page,
}) => {
  await signedIn(page);
  const [record, review] = await areaPaths(page);
  for (const path of ["/", record, review]) {
    await page.goto(path);
    const header = page.getByRole("banner");
    const nav = page.getByRole("navigation").first();
    const main = page.getByRole("main");
    const footer = page.getByRole("contentinfo");
    await expect(header).toBeVisible();
    await expect(nav).toBeVisible();
    await expect(main).toBeVisible();
    await expect(footer).toBeVisible();
    const top = async (l: typeof main) => (await l.boundingBox())?.y ?? NaN;
    expect(await top(header)).toBeLessThan(await top(main));
    expect(await top(nav)).toBeLessThan(await top(main));
    expect(await top(main)).toBeLessThan(await top(footer));
  }
});

/** Answers the data calls of a page (every /api/ call but sign-in settings and the user's own). */
async function mockData(page: Page, answer: (route: Route, n: number) => Promise<void>) {
  let n = 0;
  await page.route(
    (url) =>
      url.pathname.includes("/api/") &&
      !/\/api\/(auth-config|me)\b/.test(url.pathname),
    (route) => answer(route, ++n),
  );
  return () => n;
}

// case: CGNZ92-C-0005@v1
test("CGNZ92-C-0005 a page with no data renders the shared empty frame", async ({ page }) => {
  await signedIn(page);
  const [, review] = await areaPaths(page);
  await mockData(page, (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
  await page.goto(review);
  await expect(
    page.getByRole("main").getByText(/nothing to show|no (data|entries|results|items)|empty/i).first(),
  ).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
});

// case: CGNZ92-C-0006@v1
test("CGNZ92-C-0006 a failed page load renders the shared error frame with retry", async ({
  page,
}) => {
  await signedIn(page);
  const [, review] = await areaPaths(page);
  let healthy = false;
  const calls = await mockData(page, (route) =>
    healthy
      ? route.fulfill({ status: 200, contentType: "application/json", body: "[]" })
      : route.fulfill({
          status: 500,
          contentType: "application/problem+json",
          body: JSON.stringify({ status: 500, title: "Internal Server Error" }),
        }),
  );
  await page.goto(review);
  const retry = page.getByRole("button", { name: /retry|try again/i });
  await expect(retry).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("alert").first()).toBeVisible();
  const before = calls();
  healthy = true;
  await retry.click();
  await expect(retry).toBeHidden();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(
    page.getByRole("main").getByText(/nothing to show|no (data|entries|results|items)|empty/i).first(),
  ).toBeVisible();
  expect(calls()).toBeGreaterThan(before);
});
