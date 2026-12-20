import { expect, test } from "@playwright/test";
import { auth, createEntry, daysAgo, rowsOf } from "../support/api";
import { HolidaysStub } from "../support/holidays";
import { Idp, unique, type Who } from "../support/idp";

const idp = new Idp();
const holidays = new HolidaysStub();

test.beforeAll(async () => {
  await idp.start();
  await holidays.start();
});
test.afterAll(async () => {
  await holidays.stop();
  await idp.stop();
});
test.beforeEach(() => {
  holidays.mode = "ok";
  holidays.paths.length = 0;
});

const user = (country?: string): Who => ({
  sub: unique("hol"),
  name: unique("Holly"),
  role: "Reader",
  country,
});

// The holiday (D) falls on a day without an entry (E), so D appears in the chart data only as a mark.
const D = daysAgo(2);
const E = daysAgo(3);

// case: CGNZ101-C-0010@v1
test("[CGNZ101-C-0010] a holiday listed by the Holidays service is marked on the chart", async ({
  request,
}) => {
  const who = user("DE");
  holidays.holidayDate = D;
  await createEntry(request, idp, who, E, 2);
  const res = await request.get("/api/daily-totals?scope=own", { headers: auth(idp, who) });
  expect(res.status()).toBe(200);
  expect(JSON.stringify(await res.json())).toContain(D);
  expect(holidays.paths.some((p) => /\/api\/v3\/PublicHolidays\/\d{4}\/[A-Za-z]{2}/.test(p))).toBe(
    true,
  );
});

// case: CGNZ101-C-0011@v1
test("[CGNZ101-C-0011] the country claim's code is used for the holidays request", async ({
  request,
}) => {
  const who = user("DE");
  holidays.holidayDate = D;
  await createEntry(request, idp, who, E, 2);
  const res = await request.get("/api/daily-totals?scope=own", { headers: auth(idp, who) });
  expect(res.status()).toBe(200);
  expect(holidays.paths.length).toBeGreaterThan(0);
  for (const p of holidays.paths) expect(p).toMatch(/\/api\/v3\/PublicHolidays\/\d{4}\/DE$/);
});

// case: CGNZ101-C-0012@v1
test("[CGNZ101-C-0012] the configured default country (GB) is used when the claim is missing", async ({
  request,
}) => {
  const who = user(undefined);
  holidays.holidayDate = D;
  await createEntry(request, idp, who, E, 2);
  const res = await request.get("/api/daily-totals?scope=own", { headers: auth(idp, who) });
  expect(res.status()).toBe(200);
  expect(holidays.paths.length).toBeGreaterThan(0);
  for (const p of holidays.paths) expect(p).toMatch(/\/api\/v3\/PublicHolidays\/\d{4}\/GB$/);
});

// case: CGNZ101-C-0013@v1
test("[CGNZ101-C-0013] the chart data is served without holiday marks when the Holidays service fails or times out", async ({
  request,
}) => {
  test.setTimeout(180_000);
  holidays.holidayDate = D;
  for (const mode of ["error", "slow"] as const) {
    holidays.mode = mode;
    const who = user("DE");
    await createEntry(request, idp, who, E, 2);
    const res = await request.get("/api/daily-totals?scope=own", {
      headers: auth(idp, who),
      timeout: 150_000,
    });
    expect(res.status(), mode).toBe(200);
    const body = await res.json();
    expect(JSON.stringify(body), mode).toContain(E);
    expect(JSON.stringify(body), mode).not.toContain(D);
    expect(rowsOf(body).length, mode).toBeGreaterThan(0);
  }
});

// case: CGNZ101-C-0017@v1
test("[CGNZ101-C-0017] a day's chart total is the sum of its entries, read from the daily totals view", async ({
  request,
}) => {
  const who = user("DE");
  holidays.holidayDate = D;
  await createEntry(request, idp, who, E, 3);
  await createEntry(request, idp, who, E, 4);
  const res = await request.get("/api/daily-totals?scope=own", { headers: auth(idp, who) });
  expect(res.status()).toBe(200);
  const day = rowsOf(await res.json()).find((r) => JSON.stringify(r).includes(E));
  expect(day, "a total for the date").toBeTruthy();
  expect(Object.values(day!).map(Number)).toContain(7);
});
