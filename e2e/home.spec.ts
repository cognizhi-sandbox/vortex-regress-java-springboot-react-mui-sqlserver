import { expect, test } from "@playwright/test";

test("the root route shows the landing page, its area links and the navigation", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Welcome" })).toBeVisible();
  const main = page.getByRole("main");
  await expect(main.getByRole("link", { name: /record a time entry/i })).toBeVisible();
  await expect(main.getByRole("link", { name: /review entries/i })).toBeVisible();
  await expect(page.getByRole("navigation").getByRole("link", { name: "Home" })).toBeVisible();
});

test("the API reads a user through the frontend's /api", async ({ request }) => {
  const res = await request.get("/api/users/1");
  expect(res.ok()).toBe(true);
  expect(await res.json()).toEqual({ id: 1, name: "Ada Lovelace", email: "ada@example.com" });
});
