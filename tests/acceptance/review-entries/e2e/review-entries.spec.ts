import type { Server } from "node:http";
import { expect, test, type Page } from "@playwright/test";
import {
  addEntry,
  signToken,
  startHolidays,
  startNotification,
  startProvider,
  stop,
} from "../support";

// One file for the browser cases: the stand-ins listen on fixed ports.
const servers: Server[] = [];
const holidays = startHolidays();

test.beforeAll(async () => {
  test.setTimeout(300_000);
  servers.push(await startProvider(), await startNotification(), await holidays.start());
});

test.afterAll(async () => {
  for (const s of servers) await stop(s);
});

/** Signs the browser in by placing the user where oidc-client-ts keeps it, then opens the review page. */
async function openReview(page: Page, token: string, sub: string): Promise<void> {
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
  await page.goto("/");
  await page
    .getByRole("main")
    .getByRole("link", { name: /review entries/i })
    .first()
    .click();
  await expect(page.getByRole("grid")).toBeVisible();
}

/** The numbers in a grid column, top to bottom, found by its header's name. */
async function column(page: Page, header: RegExp): Promise<number[]> {
  const grid = page.getByRole("grid");
  const index = await grid.getByRole("columnheader", { name: header }).first().getAttribute("aria-colindex");
  const cells = grid.locator(`[role="row"] [role="gridcell"][aria-colindex="${index}"]`);
  const texts = await cells.allTextContents();
  return texts.map((t) => parseFloat(t.replace(",", ".")));
}

// case: CGNZ92-C-0010@v1
test("[CGNZ92-C-0010] own entries are listed newest first by default", async ({ page, request }) => {
  const sub = "review-e10";
  const token = signToken(sub, "Reader");
  // Hours identify the dates: 6 on the newest, 5 in the middle, 4 on the oldest.
  await addEntry(request, token, "2026-04-08", 4);
  await addEntry(request, token, "2026-04-22", 6);
  await addEntry(request, token, "2026-04-15", 5);
  await openReview(page, token, sub);
  await expect.poll(() => column(page, /hours/i)).toEqual([6, 5, 4]);
});

// case: CGNZ92-C-0011@v1
test("[CGNZ92-C-0011] sorting by hours orders the rows", async ({ page, request }) => {
  const sub = "review-e11";
  const token = signToken(sub, "Reader");
  await addEntry(request, token, "2026-04-08", 3);
  await addEntry(request, token, "2026-04-15", 1);
  await addEntry(request, token, "2026-04-22", 2);
  await openReview(page, token, sub);
  const header = page.getByRole("grid").getByRole("columnheader", { name: /hours/i }).first();
  await header.click();
  await expect.poll(() => column(page, /hours/i)).toEqual([1, 2, 3]);
  await header.click();
  await expect.poll(() => column(page, /hours/i)).toEqual([3, 2, 1]);
});

// case: CGNZ92-C-0013@v1
test("[CGNZ92-C-0013] an Admin switches the table to everyone's entries", async ({
  page,
  request,
}) => {
  await addEntry(request, signToken("review-e13-other", "Reader"), "2026-04-14", 7.25, "other users entry");
  await addEntry(request, signToken("review-e13-admin", "Admin"), "2026-04-14", 1.5, "admins own entry");
  await openReview(page, signToken("review-e13-admin", "Admin"), "review-e13-admin");
  const grid = page.getByRole("grid");
  await expect(grid).toContainText("admins own entry");
  await expect(grid).not.toContainText("other users entry");
  await page
    .getByLabel(/^everyone's entries$/i)
    .or(page.getByRole("button", { name: /everyone's entries/i }))
    .first()
    .click();
  await expect(grid).toContainText("other users entry");
  await expect(grid).toContainText("admins own entry");
});

// case: CGNZ92-C-0014@v1
test("[CGNZ92-C-0014] a Reader is offered no Everyone's entries control", async ({ page }) => {
  await openReview(page, signToken("review-e14", "Reader"), "review-e14");
  await expect(page.getByText(/everyone's entries/i)).toHaveCount(0);
  await expect(page.getByLabel(/^everyone's entries$/i)).toHaveCount(0);
  await expect(page.getByRole("button", { name: /everyone's entries/i })).toHaveCount(0);
});

// case: CGNZ92-C-0018@v1
test("[CGNZ92-C-0018] with the Holidays service down the page shows hours and a notice", async ({
  page,
  request,
}) => {
  holidays.state.mode = { kind: "down" };
  const sub = "review-e18";
  const token = signToken(sub, "Reader", { country: "BE" });
  await addEntry(request, token, "2026-04-14", 4, "hours with no holiday marks");
  await openReview(page, token, sub);
  await expect(page.getByRole("grid")).toContainText("hours with no holiday marks");
  await expect(
    page.getByText(/holidays?.{0,40}unavailable|unavailable.{0,40}holidays?/i).first(),
  ).toBeVisible();
});
