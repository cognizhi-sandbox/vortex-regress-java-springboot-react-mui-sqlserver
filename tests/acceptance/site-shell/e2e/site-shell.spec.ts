import { expect, test, type Page } from "@playwright/test";

// The primary areas of the application, as the approved design names them.
const AREAS = [/record.*time entry/i, /review.*entries/i];

async function areaHrefs(page: Page): Promise<string[]> {
  const hrefs: string[] = [];
  for (const name of AREAS) {
    const link = page.getByRole("main").getByRole("link", { name }).first();
    await expect(link).toBeVisible();
    const href = await link.getAttribute("href");
    expect(href).toBeTruthy();
    hrefs.push(href as string);
  }
  return hrefs;
}

// case: CGNZ101-C-0001@v1
test("[CGNZ101-C-0001] the root route shows a landing page linking to every primary area", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("main").getByRole("heading").first()).toBeVisible();
  for (const name of AREAS) {
    const link = page.getByRole("main").getByRole("link", { name }).first();
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).not.toHaveURL(/\/$/);
    await expect(page.getByRole("main")).toBeVisible();
    await page.goto("/");
  }
});

// case: CGNZ101-C-0002@v1
test("[CGNZ101-C-0002] the landing page has one link per primary area with its own href", async ({
  page,
}) => {
  await page.goto("/");
  const hrefs = await areaHrefs(page);
  expect(new Set(hrefs).size).toBe(AREAS.length);
  for (const href of hrefs) expect(href).not.toBe("/");
});

// case: CGNZ101-C-0003@v1
test("[CGNZ101-C-0003] the global navigation with a Home link is on every page", async ({
  page,
}) => {
  await page.goto("/");
  const hrefs = await areaHrefs(page);
  for (const href of ["/", ...hrefs]) {
    await page.goto(href);
    const nav = page.getByRole("navigation").first();
    await expect(nav).toBeVisible();
    await expect(nav.getByRole("link", { name: /home/i })).toBeVisible();
  }
  await page.goto(hrefs[0]);
  await page.getByRole("navigation").first().getByRole("link", { name: /home/i }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("main").getByRole("link", { name: AREAS[0] }).first()).toBeVisible();
});

// case: CGNZ101-C-0004@v1
test("[CGNZ101-C-0004] page content renders inside the shared header, navigation and footer", async ({
  page,
}) => {
  await page.goto("/");
  const hrefs = await areaHrefs(page);
  for (const href of ["/", ...hrefs]) {
    await page.goto(href);
    const header = page.getByRole("banner");
    const nav = page.getByRole("navigation").first();
    const main = page.getByRole("main");
    const footer = page.getByRole("contentinfo");
    await expect(header).toBeVisible();
    await expect(nav).toBeVisible();
    await expect(main).toBeVisible();
    await expect(footer).toBeVisible();
    await expect(main.getByRole("heading").first()).toBeVisible();
    // the page content sits between the shell's header and footer
    const [h, m, f] = await Promise.all([
      header.boundingBox(),
      main.boundingBox(),
      footer.boundingBox(),
    ]);
    expect(h && m && f).toBeTruthy();
    expect(m!.y).toBeGreaterThanOrEqual(h!.y + h!.height - 1);
    expect(f!.y).toBeGreaterThanOrEqual(m!.y + m!.height - 1);
  }
});

// case: CGNZ101-C-0005@v1
test("[CGNZ101-C-0005] a page with no data renders the shared empty frame", async ({ page }) => {
  await page.route("**/api/**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
  await page.goto("/");
  await expect(page.getByTestId("empty-frame")).toBeVisible();
});

// case: CGNZ101-C-0006@v1
test("[CGNZ101-C-0006] a failed load renders the shared error frame and retry recovers", async ({
  page,
}) => {
  let failing = true;
  await page.route("**/api/**", (route) =>
    failing
      ? route.fulfill({ status: 500, contentType: "application/problem+json", body: "{}" })
      : route.continue(),
  );
  await page.goto("/");
  const frame = page.getByTestId("error-frame");
  await expect(frame).toBeVisible();
  const retry = frame.getByRole("button", { name: /retry|try again/i });
  await expect(retry).toBeVisible();
  failing = false;
  await retry.click();
  await expect(frame).toBeHidden();
  await expect(page.getByRole("main")).toBeVisible();
});
