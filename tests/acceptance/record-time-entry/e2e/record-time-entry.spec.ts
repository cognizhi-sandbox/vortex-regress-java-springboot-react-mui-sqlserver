import { expect, test } from "@playwright/test";
import { listEntries, today, tomorrow } from "../support/api";
import { openRecordForm } from "../support/browser";
import { Idp, unique, type Who } from "../support/idp";
import { NotificationStub } from "../support/notification";

const idp = new Idp();
const notification = new NotificationStub();
test.beforeAll(async () => {
  await idp.start();
  await notification.start();
});
test.afterAll(async () => {
  await notification.stop();
  await idp.stop();
});

const person = (): Who => ({ sub: unique("rd"), name: unique("Reader"), role: "Reader" });

// case: CGNZ101-C-0026@v1
test("[CGNZ101-C-0026] the record form shows Date, Hours and Note fields and a Save button", async ({
  page,
}) => {
  await openRecordForm(page, idp, person());
  await expect(page.getByLabel("Date")).toBeVisible();
  await expect(page.getByLabel("Hours")).toBeVisible();
  await expect(page.getByLabel("Note")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save" })).toBeVisible();
});

// case: CGNZ101-C-0027@v1
test("[CGNZ101-C-0027] a filled form is saved with the signed-in user as owner", async ({
  page,
  request,
}) => {
  const who = person();
  await openRecordForm(page, idp, who);
  await page.getByLabel("Date").fill(today());
  await page.getByLabel("Hours").fill("6.5");
  await page.getByLabel("Note").fill("typed in the form");
  const saved = page.waitForResponse(
    (r) => r.url().includes("/api/time-entries") && r.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Save" }).click();
  expect((await saved).status()).toBeLessThan(300);
  const rows = await listEntries(request, idp, who, "own");
  expect(rows).toHaveLength(1);
  expect(Number(rows[0].hours)).toBe(6.5);
  expect(rows[0].note).toBe("typed in the form");
});

// case: CGNZ101-C-0023@v1
test("[CGNZ101-C-0023] the browser refuses 24.5 hours and sends nothing", async ({ page, request }) => {
  const who = person();
  await openRecordForm(page, idp, who);
  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/time-entries") && r.method() === "POST") sent.push(r.url());
  });
  await page.getByLabel("Date").fill(today());
  await page.getByLabel("Hours").fill("24.5");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText(/hours/i).filter({ hasText: /24|at most|less|greater|more|invalid|must/i }).first()).toBeVisible();
  await expect(page.getByLabel("Hours")).toHaveAttribute("aria-invalid", "true");
  expect(sent).toHaveLength(0);
  expect(await listEntries(request, idp, who, "own")).toHaveLength(0);
});

// case: CGNZ101-C-0024@v1
test("[CGNZ101-C-0024] the form shows an error for tomorrow's date and sends nothing", async ({
  page,
  request,
}) => {
  const who = person();
  await openRecordForm(page, idp, who);
  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/time-entries") && r.method() === "POST") sent.push(r.url());
  });
  await page.getByLabel("Date").fill(tomorrow());
  await page.getByLabel("Hours").fill("2");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByLabel("Date")).toHaveAttribute("aria-invalid", "true");
  expect(sent).toHaveLength(0);
  expect(await listEntries(request, idp, who, "own")).toHaveLength(0);
});
