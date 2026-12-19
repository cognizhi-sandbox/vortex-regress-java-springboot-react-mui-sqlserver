import { expect, test } from "@playwright/test";

test("the record page shows the form and rejects 25 hours in the browser", async ({ page }) => {
  await page.goto("/record");
  await expect(page.getByRole("heading", { level: 1, name: "Record a time entry" })).toBeVisible();
  await page.getByLabel("Hours").fill("25");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByLabel("Hours")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText("Enter more than 0 and at most 24 hours.").first()).toBeVisible();
});
