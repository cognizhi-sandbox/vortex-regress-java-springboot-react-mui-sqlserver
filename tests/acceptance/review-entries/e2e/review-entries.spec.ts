import { expect, test } from "@playwright/test";
import { createEntry, daysAgo } from "../support/api";
import { openReview } from "../support/browser";
import { Idp, unique, type Who } from "../support/idp";

const idp = new Idp();
test.beforeAll(() => idp.start());
test.afterAll(() => idp.stop());

const person = (role: "Admin" | "Reader", label: string): Who => ({
  sub: unique(label.toLowerCase()),
  name: unique(label),
  role,
});

const bodyRows = (page: import("@playwright/test").Page) =>
  page.getByRole("grid").getByRole("row").filter({ has: page.getByRole("gridcell") });

// case: CGNZ101-C-0008@v1
test("[CGNZ101-C-0008] sorting by hours reorders the rows ascending, then descending", async ({
  page,
  request,
}) => {
  const who = person("Reader", "Sorty");
  await createEntry(request, idp, who, daysAgo(4), 5);
  await createEntry(request, idp, who, daysAgo(5), 1);
  await createEntry(request, idp, who, daysAgo(6), 3);
  await openReview(page, idp, who);
  const header = page.getByRole("columnheader", { name: /hours/i });
  const hours = async () =>
    (await bodyRows(page).allInnerTexts()).map((t) => {
      const cells = t.split(/\t|\n/).map((c) => c.trim());
      return Number(cells.find((c) => /^\d+(\.\d+)?$/.test(c) && [1, 3, 5].includes(Number(c))));
    });
  await header.click();
  await expect.poll(hours).toEqual([1, 3, 5]);
  await header.click();
  await expect.poll(hours).toEqual([5, 3, 1]);
});

// case: CGNZ101-C-0009@v1
test("[CGNZ101-C-0009] an Admin turning on Everyone's entries sees all users' entries with an owner name column", async ({
  page,
  request,
}) => {
  const admin = person("Admin", "Boss");
  const a = person("Reader", "Alice");
  const b = person("Reader", "Bob");
  const date = daysAgo(1 + Math.floor(Math.random() * 900));
  await createEntry(request, idp, a, date, 3);
  await createEntry(request, idp, b, date, 4);
  await openReview(page, idp, admin);
  await expect(page.getByText(a.name)).toHaveCount(0);
  await page.getByLabel(/^everyone's entries$/i).check();
  await expect(page.getByRole("columnheader", { name: /owner/i })).toBeVisible();
  await expect(page.getByRole("gridcell", { name: a.name })).toBeVisible();
  await expect(page.getByRole("gridcell", { name: b.name })).toBeVisible();
  // the chart sums hours across users: 3 + 4 on that date
  const totals = await page.request.get("/api/daily-totals?scope=all", {
    headers: { Authorization: `Bearer ${idp.accessToken(admin)}` },
  });
  expect(totals.status()).toBe(200);
  const day = JSON.stringify(await totals.json());
  expect(day).toContain(date);
  expect(day).toMatch(new RegExp(`${date}[^}]*\\b7(\\.0+)?\\b|\\b7(\\.0+)?\\b[^{]*${date}`));
});

// case: CGNZ101-C-0020@v1
test("[CGNZ101-C-0020] a Reader is not offered the Everyone's entries control", async ({
  page,
}) => {
  await openReview(page, idp, person("Reader", "Rita"));
  await expect(page.getByRole("grid")).toBeVisible();
  await expect(page.getByLabel(/^everyone's entries$/i)).toHaveCount(0);
  await expect(page.getByText(/everyone's entries/i)).toHaveCount(0);
});

// case: CGNZ101-C-0016@v1
test("[CGNZ101-C-0016] the review page has no control to unlock a week", async ({ page }) => {
  await openReview(page, idp, person("Admin", "Locky"));
  await expect(page.getByRole("button", { name: /lock/i }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /unlock|reopen|release/i })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /unlock|reopen|release/i })).toHaveCount(0);
});
