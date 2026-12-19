import type { Server } from "node:http";
import { expect, test, type APIRequestContext } from "@playwright/test";
import {
  auth,
  foreignToken,
  rowsOf,
  signToken,
  startHolidays,
  startNotification,
  startProvider,
  stop,
} from "../support";

// One file: the stand-ins listen on fixed ports, so the cases run in order.
test.describe.configure({ mode: "serial" });

const servers: Server[] = [];

test.beforeAll(async () => {
  test.setTimeout(300_000);
  servers.push(await startProvider(), await startNotification(), await startHolidays());
});

test.afterAll(async () => {
  for (const s of servers) await stop(s);
});

const admin = () => signToken("access-admin", "Admin");
const reader = (sub: string) => signToken(sub, "Reader");

function addEntry(request: APIRequestContext, token: string, entryDate: string, note: string) {
  return request.post("/api/time-entries", {
    headers: auth(token),
    data: { entryDate, date: entryDate, hours: 1, note },
  });
}

const notesOf = async (res: { json(): Promise<unknown> }) =>
  rowsOf(await res.json()).map((r) => String(r.note));

// case: CGNZ92-C-0037@v1
test("[CGNZ92-C-0037] the entries API answers 401 to GET and POST with no access token", async ({
  request,
}) => {
  const get = await request.get("/api/time-entries");
  expect(get.status()).toBe(401);
  const post = await request.post("/api/time-entries", {
    data: { entryDate: "2026-02-02", date: "2026-02-02", hours: 1, note: "anon" },
  });
  expect(post.status()).toBe(401);
  expect(await get.text()).not.toContain("note");
});

// case: CGNZ92-C-0039@v1
test("[CGNZ92-C-0039] a Reader's call for everyone's entries is answered 403 with no entries", async ({
  request,
}) => {
  expect((await addEntry(request, reader("access-c39-other"), "2026-02-03", "c39-secret")).ok()).toBe(true);
  const res = await request.get("/api/time-entries/all", { headers: auth(reader("access-c39")) });
  expect(res.status()).toBe(403);
  expect(await res.text()).not.toContain("c39-secret");
});

// case: CGNZ92-C-0040@v1
test("[CGNZ92-C-0040] a Reader's week lock is answered 403 and no week is locked", async ({
  request,
}) => {
  const token = reader("access-c40");
  const res = await request.post("/api/weeks/lock", {
    headers: auth(token),
    data: { date: "2026-04-15" },
  });
  expect(res.status()).toBe(403);
  // Nothing is locked: an entry dated in that week is still accepted.
  expect((await addEntry(request, token, "2026-04-15", "c40-after")).ok()).toBe(true);
});

// case: CGNZ92-C-0041@v1
test("[CGNZ92-C-0041] health, liveness and readiness answer 200 without sign-in and report the database UP", async ({
  request,
}) => {
  const health = await request.get("/actuator/health");
  expect(health.status()).toBe(200);
  const body = (await health.json()) as { status: string; components?: Record<string, { status: string }> };
  expect(body.status).toBe("UP");
  expect(body.components?.db?.status).toBe("UP");
  expect((await request.get("/actuator/health/liveness")).status()).toBe(200);
  expect((await request.get("/actuator/health/readiness")).status()).toBe(200);
});

// case: CGNZ92-C-0042@v1
test("[CGNZ92-C-0042] an Admin in the roles claim is accepted on an Admin-only API", async ({
  request,
}) => {
  const res = await request.get("/api/time-entries/all", { headers: auth(admin()) });
  expect(res.status()).toBe(200);
});

// case: CGNZ92-C-0043@v1
test("[CGNZ92-C-0043] a token from a different tenant is answered 401", async ({ request }) => {
  const res = await request.get("/api/time-entries", { headers: auth(foreignToken()) });
  expect(res.status()).toBe(401);
});

// case: CGNZ92-C-0044@v1
test("[CGNZ92-C-0044] a Reader receives only their own entries", async ({ request }) => {
  const u1 = reader("access-u1");
  expect((await addEntry(request, u1, "2026-05-04", "c44-u1")).ok()).toBe(true);
  expect((await addEntry(request, reader("access-u2"), "2026-05-05", "c44-u2")).ok()).toBe(true);
  expect((await addEntry(request, reader("access-u3"), "2026-05-06", "c44-u3")).ok()).toBe(true);
  const res = await request.get("/api/time-entries", { headers: auth(u1) });
  expect(res.ok()).toBe(true);
  const notes = await notesOf(res);
  expect(notes).toContain("c44-u1");
  expect(notes).not.toContain("c44-u2");
  expect(notes).not.toContain("c44-u3");
});

// case: CGNZ92-C-0045@v1
test("[CGNZ92-C-0045] an Admin receives everyone's entries", async ({ request }) => {
  expect((await addEntry(request, reader("access-v1"), "2026-06-01", "c45-u1")).ok()).toBe(true);
  expect((await addEntry(request, reader("access-v2"), "2026-06-02", "c45-u2")).ok()).toBe(true);
  expect((await addEntry(request, reader("access-v3"), "2026-06-03", "c45-u3")).ok()).toBe(true);
  const res = await request.get("/api/time-entries/all?size=500", { headers: auth(admin()) });
  expect(res.ok()).toBe(true);
  const notes = await notesOf(res);
  for (const n of ["c45-u1", "c45-u2", "c45-u3"]) expect(notes).toContain(n);
});

// case: CGNZ92-C-0046@v1
test("[CGNZ92-C-0046] an Admin's week lock is accepted", async ({ request }) => {
  const res = await request.post("/api/weeks/lock", {
    headers: auth(admin()),
    data: { date: "2026-08-12" },
  });
  expect(res.status()).toBeGreaterThanOrEqual(200);
  expect(res.status()).toBeLessThan(300);
});
