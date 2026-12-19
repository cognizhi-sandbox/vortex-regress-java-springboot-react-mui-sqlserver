import { expect, test } from "@playwright/test";

test("[CGNZ92-C-0001] the root route shows the landing page with a link to every primary area", async ({
  page,
}) => {
  await page.goto("/");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(main.getByRole("link", { name: "Record a time entry" })).toHaveAttribute(
    "href",
    "/record",
  );
  await expect(main.getByRole("link", { name: "Review entries" })).toHaveAttribute(
    "href",
    "/review",
  );
  await expect(main.getByRole("link", { name: "Account" })).toHaveAttribute("href", "/account");
});

test("[CGNZ92-C-0003] the global navigation links back to the landing page from every page", async ({
  page,
}) => {
  for (const path of ["/record", "/review"]) {
    await page.goto(path);
    const home = page.getByRole("navigation").first().getByRole("link", { name: "Home" });
    await expect(home).toHaveAttribute("href", "/");
    await home.click();
    await expect(page).toHaveURL(/\/$/);
  }
});

test("the API reads a user through the frontend's /api", async ({ request }) => {
  const res = await request.get("/api/users/1");
  expect(res.ok()).toBe(true);
  expect(await res.json()).toEqual({ id: 1, name: "Ada Lovelace", email: "ada@example.com" });
});
