import type { Server } from "node:http";
import { expect, test } from "@playwright/test";
import {
  addEntry,
  auth,
  dateOf,
  holidayPart,
  lockWeek,
  ownEntries,
  signToken,
  startHolidays,
  startNotification,
  startProvider,
  stop,
  totalFor,
  totals,
} from "../support";

// One file for the API cases: the stand-ins listen on fixed ports, and the cases share the locked
// weeks, so they run in order. Each case signs in as a user of its own.
test.describe.configure({ mode: "serial" });

const servers: Server[] = [];
const holidays = startHolidays();

test.beforeAll(async () => {
  test.setTimeout(300_000);
  servers.push(await startProvider(), await startNotification(), await holidays.start());
});

test.afterAll(async () => {
  for (const s of servers) await stop(s);
});

const admin = () => signToken("review-admin", "Admin");
const reader = (sub: string, claims: object = {}) => signToken(sub, "Reader", claims);

// case: CGNZ92-C-0019@v1
test("[CGNZ92-C-0019] an Admin's lock on a Wednesday records that week's Monday", async ({
  request,
}) => {
  // Wednesday 2026-03-04 belongs to the week of Monday 2026-03-02.
  const res = await lockWeek(request, admin(), "2026-03-04");
  expect(res.ok()).toBe(true);
  const token = reader("review-c19");
  // The week's Monday is locked, so the Monday is refused; the days around the week are not.
  expect((await addEntry(request, token, "2026-03-02", 1)).status()).toBeGreaterThanOrEqual(400);
  expect((await addEntry(request, token, "2026-03-08", 1)).status()).toBeGreaterThanOrEqual(400);
  expect((await addEntry(request, token, "2026-03-01", 1)).ok()).toBe(true);
  expect((await addEntry(request, token, "2026-03-09", 1)).ok()).toBe(true);
  const dates = (await ownEntries(request, token)).map(dateOf);
  expect(dates.sort()).toEqual(["2026-03-01", "2026-03-09"]);
});

// case: CGNZ92-C-0007@v1
test("[CGNZ92-C-0007] adding an entry dated in a locked week is refused", async ({ request }) => {
  expect((await lockWeek(request, admin(), "2026-03-02")).ok()).toBe(true);
  const token = reader("review-c07");
  const res = await addEntry(request, token, "2026-03-04", 4, "four hours");
  expect(res.status()).toBeGreaterThanOrEqual(400);
  expect(res.status()).toBeLessThan(500);
  const stored = (await ownEntries(request, token)).filter((e) => dateOf(e) === "2026-03-04");
  expect(stored).toHaveLength(0);
});

// case: CGNZ92-C-0008@v1
test("[CGNZ92-C-0008] changing an entry in a locked week is refused", async ({ request }) => {
  const token = reader("review-c08");
  // The week of Monday 2026-02-09, locked only after the entry exists.
  const added = await addEntry(request, token, "2026-02-11", 4, "to be locked");
  expect(added.ok()).toBe(true);
  const id = ((await added.json()) as { id?: unknown }).id;
  expect(id).toBeDefined();
  expect((await lockWeek(request, admin(), "2026-02-11")).ok()).toBe(true);
  const change = await request.put(`/api/time-entries/${String(id)}`, {
    headers: auth(token),
    data: { entryDate: "2026-02-11", date: "2026-02-11", hours: 9, note: "changed" },
  });
  expect(change.status()).toBeGreaterThanOrEqual(400);
  const entry = (await ownEntries(request, token)).find((e) => dateOf(e) === "2026-02-11");
  expect(Number(entry?.hours)).toBe(4);
});

// case: CGNZ92-C-0009@v1
test("[CGNZ92-C-0009] locking an already locked week has no effect", async ({ request }) => {
  // The week of 2026-03-02 was locked by the cases above.
  const again = await lockWeek(request, admin(), "2026-03-06");
  expect(again.ok()).toBe(true);
  const token = reader("review-c09");
  // Still locked, and the neighbouring week was not locked by the repeat.
  expect((await addEntry(request, token, "2026-03-03", 1)).status()).toBeGreaterThanOrEqual(400);
  expect((await addEntry(request, token, "2026-03-10", 1)).ok()).toBe(true);
  expect((await ownEntries(request, token)).map(dateOf)).toEqual(["2026-03-10"]);
});

// case: CGNZ92-C-0012@v1
test("[CGNZ92-C-0012] the daily total sums two entries of one date from the view", async ({
  request,
}) => {
  holidays.state.mode = { kind: "ok", date: "2026-12-25", name: "Unrelated Holiday" };
  const token = reader("review-c12");
  expect((await addEntry(request, token, "2026-05-13", 2)).ok()).toBe(true);
  expect((await addEntry(request, token, "2026-05-13", 3)).ok()).toBe(true);
  const res = await totals(request, token);
  expect(res.ok()).toBe(true);
  expect(totalFor(await res.json(), "2026-05-13")).toBe(5);
});

// case: CGNZ92-C-0014@v1
test("[CGNZ92-C-0014] a Reader's call for everyone's entries is refused with 403", async ({
  request,
}) => {
  const denied = await request.get("/api/time-entries/all", { headers: auth(reader("review-c14")) });
  expect(denied.status()).toBe(403);
  const allowed = await request.get("/api/time-entries/all", { headers: auth(admin()) });
  expect(allowed.status()).toBe(200);
});

// case: CGNZ92-C-0015@v1
test("[CGNZ92-C-0015] a public holiday in the shown period is marked", async ({ request }) => {
  holidays.state.mode = { kind: "ok", date: "2026-05-06", name: "Review Test Holiday" };
  const token = reader("review-c15", { country: "FR" });
  expect((await addEntry(request, token, "2026-05-05", 2)).ok()).toBe(true);
  const res = await totals(request, token);
  expect(res.ok()).toBe(true);
  const body = await res.json();
  expect(totalFor(body, "2026-05-05")).toBe(2);
  expect(holidayPart(body)).toContain("2026-05-06");
});

// case: CGNZ92-C-0016@v1
test("[CGNZ92-C-0016] the country code from the profile claim is used for holidays", async ({
  request,
}) => {
  holidays.state.mode = { kind: "ok", date: "2026-05-06", name: "Review Test Holiday" };
  holidays.state.requests.length = 0;
  const token = reader("review-c16", { country: "NL" });
  expect((await addEntry(request, token, "2026-05-12", 1)).ok()).toBe(true);
  expect((await totals(request, token)).ok()).toBe(true);
  expect(holidays.state.requests.length).toBeGreaterThan(0);
  for (const path of holidays.state.requests) expect(path).toMatch(/\/PublicHolidays\/\d{4}\/NL$/);
});

// case: CGNZ92-C-0017@v1
test("[CGNZ92-C-0017] a missing country claim falls back to the default country", async ({
  request,
}) => {
  holidays.state.mode = { kind: "ok", date: "2026-05-06", name: "Review Test Holiday" };
  holidays.state.requests.length = 0;
  const token = reader("review-c17");
  expect((await addEntry(request, token, "2026-05-12", 1)).ok()).toBe(true);
  expect((await totals(request, token)).ok()).toBe(true);
  expect(holidays.state.requests.length).toBeGreaterThan(0);
  // The request names the configured default: a two-letter code, not the NL of the case above.
  for (const path of holidays.state.requests) {
    expect(path).toMatch(/\/PublicHolidays\/\d{4}\/(?!NL$)[A-Za-z]{2}$/);
  }
});

// case: CGNZ92-C-0018@v1
test("[CGNZ92-C-0018] with the Holidays service down the totals have no marks", async ({
  request,
}) => {
  holidays.state.mode = { kind: "down" };
  const token = reader("review-c18", { country: "BE" });
  expect((await addEntry(request, token, "2026-05-05", 4)).ok()).toBe(true);
  const res = await totals(request, token);
  expect(res.ok()).toBe(true);
  const body = await res.json();
  expect(totalFor(body, "2026-05-05")).toBe(4);
  expect(holidayPart(body)).not.toContain("2026-05-06");
  expect(JSON.stringify(body)).not.toContain("Review Test Holiday");
});

// case: CGNZ92-C-0020@v1
test("[CGNZ92-C-0020] a Reader's week lock request is refused", async ({ request }) => {
  const token = reader("review-c20");
  const res = await lockWeek(request, token, "2026-06-03");
  expect(res.status()).toBe(403);
  // No row was added: the week of 2026-06-01 still takes entries.
  expect((await addEntry(request, token, "2026-06-03", 1)).ok()).toBe(true);
});

// case: CGNZ92-C-0021@v1
test("[CGNZ92-C-0021] own entries load within one second", async ({ request }) => {
  test.setTimeout(240_000);
  const token = reader("review-c21");
  const jobs: [string, number][] = [];
  for (let day = 0; day < 100; day++) {
    const date = new Date(Date.UTC(2026, 6, 1 + day)).toISOString().slice(0, 10);
    for (let n = 1; n <= 5; n++) jobs.push([date, n]);
  }
  for (let i = 0; i < jobs.length; i += 20) {
    const batch = await Promise.all(
      jobs.slice(i, i + 20).map(([date, n]) => addEntry(request, token, date, n)),
    );
    for (const res of batch) expect(res.ok()).toBe(true);
  }
  const started = performance.now();
  const res = await request.get("/api/time-entries", { headers: auth(token) });
  const elapsed = performance.now() - started;
  expect(res.ok()).toBe(true);
  expect((await res.json()) as unknown).toBeTruthy();
  expect(elapsed).toBeLessThan(1000);
});
