import { expect, test } from "@playwright/test";

// The default end-to-end run starts the application with sign-in off, so the page is behind its
// sign-in gate here. The signed-in journeys (sorting, Everyone's entries, locking a week) are the
// acceptance suite's (tests/acceptance/review-entries).
test("the review page opens inside the shell and asks for sign-in", async ({ page }) => {
  await page.goto("/review-entries");
  await expect(page.getByRole("navigation").getByRole("link", { name: "Home" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Review entries" })).toBeVisible();
  await expect(page.getByText(/sign-in is not set up/i)).toBeVisible();
  await expect(page.getByRole("grid")).toHaveCount(0);
  await expect(page.getByLabel(/everyone's entries/i)).toHaveCount(0);
});
