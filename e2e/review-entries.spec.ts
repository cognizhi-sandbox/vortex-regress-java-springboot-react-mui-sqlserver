import { expect, test } from "@playwright/test";

test("the review page opens with its heading and the record action", async ({ page }) => {
  await page.goto("/review");
  await expect(page.getByRole("heading", { level: 1, name: "Review entries" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Record a time entry" }).first()).toHaveAttribute(
    "href",
    "/record",
  );
});
