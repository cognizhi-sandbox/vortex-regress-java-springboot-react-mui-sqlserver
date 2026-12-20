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
  const links = page.getByRole("main").getByRole("link");
  const hrefs = await areaHrefs(page);
  expect(new Set(hrefs).size).toBe(AREAS.length);
  for (const href of hrefs) expect(href).not.toBe("/");
  // exactly one link per area on the landing page
  for (const name of AREAS) await expect(links.filter({ name })).toHaveCount(1);
  // each href is the correct one: it opens its own area, named by the page heading
  const HEADINGS = [/time entry/i, /entries/i];
  for (const [i, href] of hrefs.entries()) {
    await page.goto(href);
    await expect(page.getByRole("main").getByRole("heading", { name: HEADINGS[i] }).first()).toBeVisible();
    if (i === 0) await expect(page.getByRole("main").getByRole("heading", { name: /review.*entries/i })).toHaveCount(0);
  }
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

// The landing page is static links; the page that loads data is the one its Review entries link
// opens. Its data requests (every /api call except the sign-in settings) are mocked.
async function openDataPage(page: Page): Promise<void> {
  await page.goto("/");
  const links = page.getByRole("main").getByRole("link", { name: AREAS[1] });
  const href = await links.first().getAttribute("href");
  expect(href).toBeTruthy();
  await page.goto(href as string);
}

// case: CGNZ101-C-0005@v1
test("[CGNZ101-C-0005] a page with no data renders the shared empty frame", async ({ page }) => {
  await page.route("**/api/**", (route) =>
    route.request().url().includes("auth-config")
      ? route.continue()
      : route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ content: [], items: [], totalElements: 0, total: 0 }),
        }),
  );
  await openDataPage(page);
  const empty = page.getByTestId("empty-frame");
  await expect(empty).toBeVisible();
  // shown instead of page content: no data grid and no error frame
  await expect(page.getByRole("grid")).toHaveCount(0);
  await expect(page.getByTestId("error-frame")).toHaveCount(0);
  // still inside the shared shell
  await expect(page.getByRole("banner")).toBeVisible();
});

// case: CGNZ101-C-0006@v1
test("[CGNZ101-C-0006] a failed load renders the shared error frame and retry recovers", async ({
  page,
}) => {
  let failing = true;
  let dataRequests = 0;
  await page.route("**/api/**", (route) => {
    if (route.request().url().includes("auth-config")) return route.continue();
    dataRequests += 1;
    return failing
      ? route.fulfill({ status: 500, contentType: "application/problem+json", body: "{}" })
      : route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ content: [], items: [], totalElements: 0, total: 0 }),
        });
  });
  await openDataPage(page);
  const frame = page.getByTestId("error-frame");
  await expect(frame).toBeVisible();
  await expect(page.getByTestId("empty-frame")).toHaveCount(0);
  const retry = frame.getByRole("button", { name: /retry|try again/i });
  await expect(retry).toBeVisible();
  const before = dataRequests;
  failing = false;
  await retry.click();
  // retry repeats the request, and the page content replaces the error frame
  await expect(frame).toBeHidden();
  expect(dataRequests).toBeGreaterThan(before);
  await expect(page.getByTestId("empty-frame").or(page.getByRole("grid")).first()).toBeVisible();
});
