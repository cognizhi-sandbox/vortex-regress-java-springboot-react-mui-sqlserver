import { expect, test } from "@playwright/test";

// The default end-to-end run starts the application with sign-in off, so the form is behind its
// sign-in gate here. The signed-in journey is the acceptance suite's (tests/acceptance/record-time-entry).
test("the record page opens inside the shell and asks for sign-in", async ({ page }) => {
  await page.goto("/record-time-entry");
  await expect(page.getByRole("navigation").getByRole("link", { name: "Home" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Record a time entry" })).toBeVisible();
  await expect(page.getByText(/sign-in is not set up/i)).toBeVisible();
  await expect(page.getByRole("button", { name: "Save" })).toHaveCount(0);
});
