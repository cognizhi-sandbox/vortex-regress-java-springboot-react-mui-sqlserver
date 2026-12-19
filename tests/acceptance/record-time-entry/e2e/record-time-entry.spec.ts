import type { Server } from "node:http";
import { expect, test, type Page } from "@playwright/test";
import {
  auth,
  ownEntries,
  saveEntry,
  signToken,
  startNotification,
  startProvider,
  stop,
  tomorrow,
} from "../support";

// One file for the browser cases: the stand-ins listen on fixed ports.
const servers: Server[] = [];

test.beforeAll(async () => {
  test.setTimeout(300_000);
  servers.push(await startProvider(), await startNotification().start());
});

test.afterAll(async () => {
  for (const s of servers) await stop(s);
});

/** Signs the browser in by placing the user where oidc-client-ts keeps it. */
async function signIn(page: Page, token: string, sub: string): Promise<void> {
  const res = await page.request.get("/api/auth-config");
  const cfg = (await res.json()) as { authority: string; clientId: string; scope: string };
  const user = {
    id_token: token,
    access_token: token,
    token_type: "Bearer",
    scope: cfg.scope,
    profile: { sub, name: sub },
    expires_at: Math.floor(Date.now() / 1000) + 3600,
  };
  await page.addInitScript(
    ([key, value]) => sessionStorage.setItem(key, value),
    [`oidc.user:${cfg.authority}:${cfg.clientId}`, JSON.stringify(user)] as const,
  );
}

async function openRecord(page: Page, token: string, sub: string): Promise<void> {
  await signIn(page, token, sub);
  await page.goto("/");
  await page
    .getByRole("link", { name: /record/i })
    .first()
    .click();
  await expect(page.getByRole("button", { name: /^save$/i })).toBeVisible();
}

// case: CGNZ92-C-0024@v1
test("[CGNZ92-C-0024] the record page shows Date, Hours and Note fields and a Save button", async ({
  page,
}) => {
  await openRecord(page, signToken("rte-e24"), "rte-e24");
  await expect(page.getByLabel(/^date(\s*\*)?$/i)).toBeVisible();
  await expect(page.getByLabel(/^hours(\s*\*)?$/i)).toBeVisible();
  await expect(page.getByLabel(/^note(\s*\*)?$/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /^save$/i })).toBeVisible();
});

async function submitAndCountPosts(
  page: Page,
  date: string,
  hours: string,
): Promise<number> {
  let posts = 0;
  const onRequest = (r: { method(): string; url(): string }) => {
    if (r.method() === "POST" && r.url().includes("/api/time-entries")) posts++;
  };
  page.on("request", onRequest);
  await page.getByLabel(/^date(\s*\*)?$/i).fill(date);
  await page.getByLabel(/^hours(\s*\*)?$/i).fill(hours);
  await page.getByRole("button", { name: /^save$/i }).click();
  // The browser's check shows its error on the field before anything is sent.
  await expect(
    page.getByLabel(/^hours(\s*\*)?$/i).or(page.getByLabel(/^date(\s*\*)?$/i)).and(page.locator("[aria-invalid=true]")).first(),
  ).toBeVisible();
  page.off("request", onRequest);
  return posts;
}

// case: CGNZ92-C-0027@v1
test("[CGNZ92-C-0027] the form and the server reject 0 and 25 hours and store nothing", async ({ page, request }) => {
  const sub = "rte-e27";
  const token = signToken(sub);
  await openRecord(page, token, sub);
  expect(await submitAndCountPosts(page, "2026-01-14", "0")).toBe(0);
  expect(await submitAndCountPosts(page, "2026-01-14", "25")).toBe(0);
  expect(await ownEntries(request, token)).toHaveLength(0);
  // The server refuses the same values when sent directly.
  for (const hours of [0, 25]) {
    expect((await saveEntry(request, token, "2026-01-14", hours)).status()).toBe(400);
  }
  expect(await ownEntries(request, token)).toHaveLength(0);
});

// case: CGNZ92-C-0028@v1
test("[CGNZ92-C-0028] the form and the server reject a future date and store nothing", async ({ page, request }) => {
  const sub = "rte-e28";
  const token = signToken(sub);
  await openRecord(page, token, sub);
  expect(await submitAndCountPosts(page, tomorrow(), "2")).toBe(0);
  expect(await ownEntries(request, token)).toHaveLength(0);
  // The server refuses the same date when sent directly.
  expect((await saveEntry(request, token, tomorrow(), 2)).status()).toBe(400);
  expect(await ownEntries(request, token)).toHaveLength(0);
});

// case: CGNZ92-C-0023@v1
test("[CGNZ92-C-0023] the table offers no edit or delete and the API has no such operation", async ({
  page,
  request,
}) => {
  const sub = "rte-e23";
  const token = signToken(sub);
  const saved = await saveEntry(request, token, "2026-01-14", 4, "keep me as saved");
  expect(saved.ok()).toBe(true);
  const id = String(((await saved.json()) as { id?: unknown }).id);
  expect(id).not.toBe("undefined");

  await signIn(page, token, sub);
  await page.goto("/");
  await page
    .getByRole("main")
    .getByRole("link", { name: /review entries/i })
    .first()
    .click();
  const grid = page.getByRole("grid");
  await expect(grid).toContainText("keep me as saved");
  await expect(grid.getByRole("button", { name: /edit|delete|remove/i })).toHaveCount(0);
  await expect(grid.getByRole("menuitem", { name: /edit|delete|remove/i })).toHaveCount(0);

  const url = `/api/time-entries/${id}`;
  const body = { entryDate: "2026-01-14", date: "2026-01-14", hours: 9, note: "changed" };
  for (const res of [
    await request.put(url, { headers: auth(token), data: body }),
    await request.patch(url, { headers: auth(token), data: body }),
    await request.delete(url, { headers: auth(token) }),
  ]) {
    expect([404, 405]).toContain(res.status());
  }
  const rows = await ownEntries(request, token);
  expect(rows).toHaveLength(1);
  expect(Number((rows[0] as Record<string, unknown>).hours)).toBe(4);
  expect((rows[0] as Record<string, unknown>).note).toBe("keep me as saved");
});
