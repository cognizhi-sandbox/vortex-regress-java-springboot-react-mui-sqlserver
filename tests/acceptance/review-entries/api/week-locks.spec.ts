import { expect, test } from "@playwright/test";
import {
  auth,
  createEntry,
  listEntries,
  lockWeek,
  postEntry,
  randomWednesday,
  shift,
} from "../support/api";
import { Idp, unique, type Who } from "../support/idp";

const idp = new Idp();
test.beforeAll(() => idp.start());
test.afterAll(() => idp.stop());

const admin = (): Who => ({ sub: unique("adm"), name: unique("Admin"), role: "Admin" });
const reader = (): Who => ({ sub: unique("rd"), name: unique("Reader"), role: "Reader" });

const refused = (status: number) => status >= 400 && status < 500;

// case: CGNZ101-C-0014@v1
test("[CGNZ101-C-0014] an Admin locking a Wednesday locks the week from its Monday to its Sunday", async ({
  request,
}) => {
  const { wed, monday, sunday } = randomWednesday();
  const who = admin();
  const res = await lockWeek(request, idp, who, wed);
  expect(res.status(), await res.text()).toBeLessThan(300);
  for (const d of [monday, wed, sunday]) {
    const save = await postEntry(request, idp, who, d, 1);
    expect(refused(save.status()), `${d} is in the locked week`).toBe(true);
  }
  for (const d of [shift(monday, -1), shift(sunday, 1)]) {
    const save = await postEntry(request, idp, who, d, 1);
    expect(save.status(), `${d} is outside the locked week`).toBeLessThan(300);
  }
});

// case: CGNZ101-C-0015@v1
test("[CGNZ101-C-0015] a Reader's request to lock a week is refused and no week is locked", async ({
  request,
}) => {
  const { wed } = randomWednesday();
  const res = await lockWeek(request, idp, reader(), wed);
  expect(res.status()).toBe(403);
  const save = await postEntry(request, idp, admin(), wed, 1);
  expect(save.status(), "the week stays open").toBeLessThan(300);
});

// case: CGNZ101-C-0016@v1
test("[CGNZ101-C-0016] the API offers no way to unlock a week", async ({ request }) => {
  const doc = await request.get("/v3/api-docs");
  expect(doc.status()).toBe(200);
  const paths = Object.keys(((await doc.json()) as { paths: Record<string, unknown> }).paths);
  expect(paths.some((p) => p.includes("/week-locks"))).toBe(true);
  expect(paths.filter((p) => /unlock|release|reopen/i.test(p))).toEqual([]);
  const { wed } = randomWednesday();
  const who = admin();
  const locked = await lockWeek(request, idp, who, wed);
  expect(locked.status()).toBeLessThan(300);
  for (const method of ["delete", "put", "patch"] as const) {
    const res = await request[method]("/api/week-locks", {
      headers: auth(idp, who),
      data: { date: wed },
    });
    expect(res.status(), method).toBeGreaterThanOrEqual(400);
  }
  const save = await postEntry(request, idp, who, wed, 1);
  expect(refused(save.status()), "the week is still locked").toBe(true);
});

// case: CGNZ101-C-0018@v1
test("[CGNZ101-C-0018] the lock records the week's Monday, the locking Admin and the time", async ({
  request,
}) => {
  const { wed, monday } = randomWednesday();
  const who = admin();
  const before = Date.now() - 60_000;
  const res = await lockWeek(request, idp, who, wed);
  expect(res.status(), await res.text()).toBeLessThan(300);
  const text = JSON.stringify(await res.json());
  expect(text).toContain(monday);
  expect(text.includes(who.sub) || text.includes(who.name)).toBe(true);
  const stamps = [...text.matchAll(/"(\d{4}-\d{2}-\d{2}T[^"]+)"/g)].map((m) => Date.parse(m[1]));
  expect(stamps.some((t) => t >= before && t <= Date.now() + 60_000)).toBe(true);
});

// case: CGNZ101-C-0019@v1
test("[CGNZ101-C-0019] adding or changing an entry dated in a locked week is refused", async ({
  request,
}) => {
  const { wed, monday } = randomWednesday();
  const who = admin();
  const created = await createEntry(request, idp, who, monday, 2);
  const lock = await lockWeek(request, idp, who, wed);
  expect(lock.status()).toBeLessThan(300);
  const add = await postEntry(request, idp, who, wed, 3);
  expect(refused(add.status())).toBe(true);
  const change = await request.put(`/api/time-entries/${String(created.id)}`, {
    headers: auth(idp, who),
    data: { date: monday, entryDate: monday, hours: 9, note: "changed" },
  });
  expect(refused(change.status())).toBe(true);
  const rows = await listEntries(request, idp, who, "own");
  const mine = rows.filter((r) => String(r.date ?? r.entryDate).startsWith(monday) || String(r.date ?? r.entryDate).startsWith(wed));
  expect(mine.length).toBe(1);
  expect(Number(mine[0].hours)).toBe(2);
});
