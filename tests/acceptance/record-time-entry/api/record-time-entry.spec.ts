import { expect, test } from "@playwright/test";
import {
  auth,
  createEntry,
  daysAgo,
  listEntries,
  lockWeek,
  logLines,
  postEntry,
  putEntry,
  randomWednesday,
  savedCounter,
  today,
  tomorrow,
} from "../support/api";
import { Idp, unique, type Who } from "../support/idp";
import { NotificationStub } from "../support/notification";

const idp = new Idp();
const notification = new NotificationStub();
test.beforeAll(async () => {
  await idp.start();
  await notification.start();
});
test.afterAll(async () => {
  await notification.stop();
  await idp.stop();
});
test.beforeEach(() => {
  notification.mode = "ok";
});

const admin = (): Who => ({ sub: unique("adm"), name: unique("Admin"), role: "Admin" });
const reader = (): Who => ({ sub: unique("rd"), name: unique("Reader"), role: "Reader" });
const refused = (status: number) => status >= 400 && status < 500;
const dateOf = (r: Record<string, unknown>) => String(r.date ?? r.entryDate ?? "").slice(0, 10);

/** a fresh past date per test, so one test's entries never mix into another's */
const freshDate = () => daysAgo(1 + Math.floor(Math.random() * 3000));

// case: CGNZ101-C-0022@v1
test("[CGNZ101-C-0022] a valid entry of 7.5 hours dated today is stored", async ({ request }) => {
  const who = reader();
  const res = await postEntry(request, idp, who, today(), 7.5, "worked");
  expect(res.status(), await res.text()).toBeLessThan(300);
  const rows = await listEntries(request, idp, who, "own");
  expect(rows.length).toBe(1);
  expect(Number(rows[0].hours)).toBe(7.5);
  expect(dateOf(rows[0])).toBe(today());
});

// case: CGNZ101-C-0024@v1
test("[CGNZ101-C-0024] an entry dated tomorrow is refused with 400 and nothing is stored", async ({
  request,
}) => {
  const who = reader();
  const res = await postEntry(request, idp, who, tomorrow(), 2);
  expect(res.status()).toBe(400);
  expect(await listEntries(request, idp, who, "own")).toHaveLength(0);
});

// case: CGNZ101-C-0023@v1
test("[CGNZ101-C-0023] the API answers 400 for 24.5 hours and stores nothing", async ({ request }) => {
  const who = reader();
  const res = await postEntry(request, idp, who, freshDate(), 24.5);
  expect(res.status()).toBe(400);
  expect(res.headers()["content-type"]).toMatch(/json/);
  expect(await listEntries(request, idp, who, "own")).toHaveLength(0);
});

// case: CGNZ101-C-0025@v1
test("[CGNZ101-C-0025] a further 8 hours on a day that already has 20 hours is saved", async ({
  request,
}) => {
  const who = reader();
  const date = freshDate();
  await createEntry(request, idp, who, date, 10);
  await createEntry(request, idp, who, date, 10);
  const res = await postEntry(request, idp, who, date, 8);
  expect(res.status(), await res.text()).toBeLessThan(300);
  const rows = await listEntries(request, idp, who, "own");
  expect(rows.filter((r) => dateOf(r) === date)).toHaveLength(3);
});

// case: CGNZ101-C-0028@v1
test("[CGNZ101-C-0028] an entry without a note is saved", async ({ request }) => {
  const who = reader();
  const res = await postEntry(request, idp, who, freshDate(), 3);
  expect(res.status(), await res.text()).toBeLessThan(300);
  expect(await listEntries(request, idp, who, "own")).toHaveLength(1);
});

// case: CGNZ101-C-0029@v1
test("[CGNZ101-C-0029] a note of 501 characters is refused and one of 500 is saved", async ({
  request,
}) => {
  const who = reader();
  const long = await postEntry(request, idp, who, freshDate(), 1, "x".repeat(501));
  expect(long.status()).toBe(400);
  expect(await listEntries(request, idp, who, "own")).toHaveLength(0);
  const ok = await postEntry(request, idp, who, freshDate(), 1, "x".repeat(500));
  expect(ok.status(), await ok.text()).toBeLessThan(300);
  expect(await listEntries(request, idp, who, "own")).toHaveLength(1);
});

// case: CGNZ101-C-0030@v1
test("[CGNZ101-C-0030] saving an entry calls POST /v1/notifications exactly once", async ({
  request,
}) => {
  const before = notification.posts();
  await createEntry(request, idp, reader(), freshDate(), 2);
  expect(notification.posts() - before).toBe(1);
});

// case: CGNZ101-C-0031@v1
test("[CGNZ101-C-0031] the entry is stored and the failure logged when Notification answers 500", async ({
  request,
}) => {
  notification.mode = "error";
  const who = reader();
  const logBefore = logLines().length;
  const res = await postEntry(request, idp, who, freshDate(), 2);
  expect(res.status(), await res.text()).toBeLessThan(300);
  expect(await listEntries(request, idp, who, "own")).toHaveLength(1);
  const added = logLines().slice(logBefore);
  expect(added.some((l) => /notif/i.test(l) && /fail|error|unavailable|could not|500/i.test(l))).toBe(
    true,
  );
});

// case: CGNZ101-C-0032@v1
test("[CGNZ101-C-0032] the stored note is tidied whether the entry is created or changed", async ({
  request,
}) => {
  const who = reader();
  await createEntry(request, idp, who, freshDate(), 1, "  worked   on  x ");
  const second = await createEntry(request, idp, who, freshDate(), 1, "placeholder");
  const change = await putEntry(request, idp, who, second.id, dateOf(second) || freshDate(), 1, " worked    on  x  ");
  expect(change.status(), await change.text()).toBeLessThan(300);
  const rows = await listEntries(request, idp, who, "own");
  expect(rows.map((r) => r.note)).toEqual(["worked on x", "worked on x"]);
});

// case: CGNZ101-C-0033@v1
test("[CGNZ101-C-0033] saving into a locked week is refused with a message that it is locked", async ({
  request,
}) => {
  const { wed } = randomWednesday();
  const boss = admin();
  const lock = await lockWeek(request, idp, boss, wed);
  expect(lock.status(), await lock.text()).toBeLessThan(300);
  const who = reader();
  const res = await postEntry(request, idp, who, wed, 2);
  expect(refused(res.status())).toBe(true);
  expect(await res.text()).toMatch(/lock/i);
  expect(await listEntries(request, idp, who, "own")).toHaveLength(0);
});

// case: CGNZ101-C-0034@v1
test("[CGNZ101-C-0034] the owner's change to an entry in a locked week is refused and leaves it unchanged", async ({
  request,
}) => {
  const { wed } = randomWednesday();
  const who = reader();
  const created = await createEntry(request, idp, who, wed, 2);
  const lock = await lockWeek(request, idp, admin(), wed);
  expect(lock.status(), await lock.text()).toBeLessThan(300);
  const res = await putEntry(request, idp, who, created.id, wed, 9);
  expect(refused(res.status())).toBe(true);
  expect(await res.text()).toMatch(/lock/i);
  const rows = await listEntries(request, idp, who, "own");
  expect(rows).toHaveLength(1);
  expect(Number(rows[0].hours)).toBe(2);
});

// case: CGNZ101-C-0035@v1
test("[CGNZ101-C-0035] every valid save answers in under one second", async ({ request }) => {
  const who = reader();
  for (let i = 0; i < 5; i++) {
    const start = Date.now();
    const res = await postEntry(request, idp, who, freshDate(), 1);
    const elapsed = Date.now() - start;
    expect(res.status(), await res.text()).toBeLessThan(300);
    expect(elapsed).toBeLessThan(1000);
  }
});

// case: CGNZ101-C-0036@v1
test("[CGNZ101-C-0036] the health endpoint answers 200 with status UP", async ({ request }) => {
  const res = await request.get("/actuator/health");
  expect(res.status()).toBe(200);
  expect(((await res.json()) as { status: string }).status).toBe("UP");
});

// case: CGNZ101-C-0037@v1
test("[CGNZ101-C-0037] the saved-entry counter rises by one on a save", async ({ request }) => {
  const before = await savedCounter(request);
  await createEntry(request, idp, reader(), freshDate(), 1);
  expect(await savedCounter(request)).toBe(before + 1);
});

// case: CGNZ101-C-0038@v1
test("[CGNZ101-C-0038] exactly one log line records a save", async ({ request }) => {
  const isSaveLine = (l: string) =>
    !/notif/i.test(l) &&
    (/(saved|recorded|created).*entr/i.test(l) || /entr.*(saved|recorded|created)/i.test(l));
  const before = logLines().filter(isSaveLine).length;
  await createEntry(request, idp, reader(), freshDate(), 1);
  expect(logLines().filter(isSaveLine).length - before).toBe(1);
});

// case: CGNZ101-C-0039@v1
test("[CGNZ101-C-0039] a token whose roles claim holds Admin is treated as an Admin", async ({
  request,
}) => {
  const boss = admin();
  const asAdmin = await request.get("/api/entries?scope=all&page=0&size=10", { headers: auth(idp, boss) });
  expect(asAdmin.status()).toBe(200);
  const asReader = await request.get("/api/entries?scope=all&page=0&size=10", {
    headers: auth(idp, reader()),
  });
  expect(asReader.status()).toBe(403);
});

// case: CGNZ101-C-0040@v1
test("[CGNZ101-C-0040] a request without a token is answered 401", async ({ request }) => {
  const res = await request.post("/api/time-entries", { data: { date: today(), hours: 1 } });
  expect(res.status()).toBe(401);
});

// case: CGNZ101-C-0041@v1
test("[CGNZ101-C-0041] the owner's change to an entry in an unlocked week is stored", async ({
  request,
}) => {
  const who = reader();
  const date = freshDate();
  const created = await createEntry(request, idp, who, date, 2);
  const res = await putEntry(request, idp, who, created.id, date, 6);
  expect(res.status(), await res.text()).toBeLessThan(300);
  const rows = await listEntries(request, idp, who, "own");
  expect(rows).toHaveLength(1);
  expect(Number(rows[0].hours)).toBe(6);
});

// case: CGNZ101-C-0042@v1
test("[CGNZ101-C-0042] another user's change is refused and the entry is unchanged", async ({
  request,
}) => {
  const a = reader();
  const b = reader();
  const date = freshDate();
  const created = await createEntry(request, idp, a, date, 2);
  const res = await putEntry(request, idp, b, created.id, date, 9);
  expect(refused(res.status())).toBe(true);
  const rows = await listEntries(request, idp, a, "own");
  expect(rows).toHaveLength(1);
  expect(Number(rows[0].hours)).toBe(2);
});

// case: CGNZ101-C-0043@v1
test("[CGNZ101-C-0043] a Reader gets only their own entries", async ({ request }) => {
  const a = reader();
  const b = reader();
  await createEntry(request, idp, a, freshDate(), 1);
  await createEntry(request, idp, b, freshDate(), 2);
  await createEntry(request, idp, b, freshDate(), 3);
  const rows = await listEntries(request, idp, a, "own");
  expect(rows).toHaveLength(1);
  expect(Number(rows[0].hours)).toBe(1);
  const all = await request.get("/api/entries?scope=all&page=0&size=100", { headers: auth(idp, a) });
  expect(all.status()).toBe(403);
});

// case: CGNZ101-C-0044@v1
test("[CGNZ101-C-0044] an Admin sees everyone's entries and a week lock is accepted", async ({
  request,
}) => {
  const a = reader();
  const b = reader();
  const boss = admin();
  await createEntry(request, idp, a, freshDate(), 1);
  await createEntry(request, idp, b, freshDate(), 2);
  const rows = await listEntries(request, idp, boss, "all");
  const text = JSON.stringify(rows);
  expect(text.includes(a.sub) || text.includes(a.name)).toBe(true);
  expect(text.includes(b.sub) || text.includes(b.name)).toBe(true);
  const lock = await lockWeek(request, idp, boss, randomWednesday().wed);
  expect(lock.status(), await lock.text()).toBeLessThan(300);
});
