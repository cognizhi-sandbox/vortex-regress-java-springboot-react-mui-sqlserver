import type { Server } from "node:http";
import { expect, test } from "@playwright/test";
import {
  dateOf,
  logText,
  ownEntries,
  saveEntry,
  signToken,
  startNotification,
  startProvider,
  stop,
  today,
  tomorrow,
} from "../support";

// One file for the API cases: the stand-ins listen on fixed ports, and the cases share one
// Notification stand-in, so they run in order. Each case signs in as a user of its own.
test.describe.configure({ mode: "serial" });

const servers: Server[] = [];
const notification = startNotification();

test.beforeAll(async () => {
  test.setTimeout(300_000);
  servers.push(await startProvider(), await notification.start());
});

test.afterAll(async () => {
  for (const s of servers) await stop(s);
});

test.beforeEach(() => {
  notification.state.mode = { kind: "ok" };
  notification.state.requests.length = 0;
});

const PAST = "2026-01-14";

// case: CGNZ92-C-0022@v1
test("[CGNZ92-C-0022] a saved entry holds the user id, date, hours, tidied note and created time", async ({
  request,
}) => {
  const sub = "rte-c22-u1";
  const token = signToken(sub);
  const res = await saveEntry(request, token, PAST, 7.5, "  roadmap   review ");
  expect(res.ok()).toBe(true);
  const rows = await ownEntries(request, token);
  expect(rows).toHaveLength(1);
  const row = rows[0] as Record<string, unknown>;
  expect(String(row.userId ?? row.user_id)).toBe(sub);
  expect(dateOf(row)).toBe(PAST);
  expect(Number(row.hours)).toBe(7.5);
  expect(row.note).toBe("roadmap review");
  expect(String(row.createdAt ?? row.created_at ?? "")).not.toBe("");
});

// case: CGNZ92-C-0025@v1
test("[CGNZ92-C-0025] the stored note is tidied however it is sent", async ({ request }) => {
  // The case also inserts a row with SQL; a spec has no connection to the database, so this
  // covers the API path with the messy note and a second shape of untidiness.
  const token = signToken("rte-c25");
  expect((await saveEntry(request, token, PAST, 1, "  worked   on   report  ")).ok()).toBe(true);
  expect((await saveEntry(request, token, PAST, 2, "worked on report")).ok()).toBe(true);
  expect((await saveEntry(request, token, PAST, 3, "\tworked    on  report   ")).ok()).toBe(true);
  const rows = await ownEntries(request, token);
  expect(rows).toHaveLength(3);
  expect(rows.map((r) => r.note)).toEqual(["worked on report", "worked on report", "worked on report"]);
});

// case: CGNZ92-C-0026@v1
test("[CGNZ92-C-0026] the save succeeds and the failure is logged when Notification answers 500", async ({
  request,
}) => {
  notification.state.mode = { kind: "fail" };
  const token = signToken("rte-c26-fail");
  const before = logText().length;
  const res = await saveEntry(request, token, PAST, 2, "notify fails");
  expect(res.ok()).toBe(true);
  expect((await ownEntries(request, token)).map((r) => r.note)).toEqual(["notify fails"]);
  expect(notification.state.requests.length).toBeGreaterThan(0);
  await expect
    .poll(() =>
      logText()
        .slice(before)
        .split("\n")
        .some((l) => /notif/i.test(l) && /warn|error|fail/i.test(l)),
    )
    .toBe(true);
});

// case: CGNZ92-C-0026@v1
test("[CGNZ92-C-0026] the save succeeds and the failure is logged when Notification times out", async ({
  request,
}) => {
  test.setTimeout(150_000);
  // Longer than any sensible client timeout.
  notification.state.mode = { kind: "slow", ms: 60_000 };
  const token = signToken("rte-c26-slow");
  const before = logText().length;
  const res = await saveEntry(request, token, PAST, 2, "notify times out");
  expect(res.ok()).toBe(true);
  expect((await ownEntries(request, token)).map((r) => r.note)).toEqual(["notify times out"]);
  await expect
    .poll(() =>
      logText()
        .slice(before)
        .split("\n")
        .some((l) => /notif/i.test(l) && /warn|error|fail|time/i.test(l)),
    )
    .toBe(true);
});

// case: CGNZ92-C-0027@v1
test("[CGNZ92-C-0027] the server rejects 0 and 25 hours and stores nothing", async ({ request }) => {
  const token = signToken("rte-c27");
  for (const hours of [0, 25]) {
    expect((await saveEntry(request, token, PAST, hours)).status()).toBe(400);
  }
  expect(await ownEntries(request, token)).toHaveLength(0);
});

// case: CGNZ92-C-0028@v1
test("[CGNZ92-C-0028] the server rejects a future date and stores nothing", async ({ request }) => {
  const token = signToken("rte-c28");
  expect((await saveEntry(request, token, tomorrow(), 2)).status()).toBe(400);
  expect(await ownEntries(request, token)).toHaveLength(0);
});

// case: CGNZ92-C-0029@v1
test("[CGNZ92-C-0029] 24 hours dated today is saved", async ({ request }) => {
  const token = signToken("rte-c29");
  expect((await saveEntry(request, token, today(), 24)).ok()).toBe(true);
  const rows = await ownEntries(request, token);
  expect(rows).toHaveLength(1);
  expect(Number((rows[0] as Record<string, unknown>).hours)).toBe(24);
});

// case: CGNZ92-C-0030@v1
test("[CGNZ92-C-0030] a note of 501 characters is rejected by the server", async ({ request }) => {
  const token = signToken("rte-c30");
  expect((await saveEntry(request, token, PAST, 2, "a".repeat(501))).status()).toBe(400);
  expect(await ownEntries(request, token)).toHaveLength(0);
});

// case: CGNZ92-C-0031@v1
test("[CGNZ92-C-0031] a note of 500 characters is saved in full", async ({ request }) => {
  const token = signToken("rte-c31");
  const note = "b".repeat(500);
  expect((await saveEntry(request, token, PAST, 2, note)).ok()).toBe(true);
  const rows = await ownEntries(request, token);
  expect(rows).toHaveLength(1);
  expect((rows[0] as Record<string, unknown>).note).toBe(note);
});

// case: CGNZ92-C-0032@v1
test("[CGNZ92-C-0032] two entries for one user and date are both stored", async ({ request }) => {
  const token = signToken("rte-c32");
  expect((await saveEntry(request, token, PAST, 2, "first")).ok()).toBe(true);
  expect((await saveEntry(request, token, PAST, 3, "second")).ok()).toBe(true);
  const rows = (await ownEntries(request, token)).filter((r) => dateOf(r) === PAST);
  expect(rows).toHaveLength(2);
  expect(rows.map((r) => r.note).sort()).toEqual(["first", "second"]);
});

// case: CGNZ92-C-0033@v1
test("[CGNZ92-C-0033] a save answers within one second", async ({ request }) => {
  const token = signToken("rte-c33");
  // One unmeasured save first, so the first request's one-time start-up cost is not counted.
  expect((await saveEntry(request, token, PAST, 1, "warm up")).ok()).toBe(true);
  for (let i = 0; i < 5; i++) {
    const start = Date.now();
    const res = await saveEntry(request, token, PAST, 1, `timed ${i}`);
    const elapsed = Date.now() - start;
    expect(res.ok()).toBe(true);
    expect(elapsed).toBeLessThan(1000);
  }
});

async function savedCount(request: import("@playwright/test").APIRequestContext): Promise<number> {
  const res = await request.get("/actuator/prometheus");
  expect(res.ok()).toBe(true);
  const text = await res.text();
  let sum = 0;
  let found = false;
  for (const line of text.split("\n")) {
    const m = /^time_entries_saved(?:_total)?(?:\{[^}]*\})?\s+([0-9.eE+-]+)/.exec(line);
    if (m) {
      sum += Number(m[1]);
      found = true;
    }
  }
  expect(found, "time_entries_saved is exposed at /actuator/prometheus").toBe(true);
  return sum;
}

// case: CGNZ92-C-0034@v1
test("[CGNZ92-C-0034] the saved-entries counter increases by one per save", async ({ request }) => {
  const token = signToken("rte-c34");
  // The browser specs run in another worker and may save an entry between two reads, so a read
  // pair that sees another save is repeated; a counter that skips or doubles never shows +1.
  const deltas: number[] = [];
  for (let attempt = 0; attempt < 5; attempt++) {
    const before = await savedCount(request);
    expect((await saveEntry(request, token, PAST, 1, `count ${attempt}`)).ok()).toBe(true);
    const delta = (await savedCount(request)) - before;
    deltas.push(delta);
    if (delta === 1) break;
  }
  expect(deltas[deltas.length - 1]).toBe(1);
});

// case: CGNZ92-C-0035@v1
test("[CGNZ92-C-0035] one log line per save holds the user id and no note text or token", async ({
  request,
}) => {
  const sub = "rte-c35-u1";
  const token = signToken(sub);
  const note = "zebra-quartz-distinctive-note";
  const before = logText().length;
  expect((await saveEntry(request, token, PAST, 2, note)).ok()).toBe(true);
  await expect.poll(() => logText().slice(before).includes(sub)).toBe(true);
  const lines = logText().slice(before).split("\n");
  expect(lines.filter((l) => l.includes(sub))).toHaveLength(1);
  const tokenBody = token.split(".")[1] as string;
  for (const line of lines) {
    expect(line).not.toContain(note);
    expect(line).not.toContain(token);
    expect(line).not.toContain(tokenBody);
  }
});

// case: CGNZ92-C-0036@v1
test("[CGNZ92-C-0036] a saved entry is sent to POST /v1/notifications", async ({ request }) => {
  const token = signToken("rte-c36");
  const note = "notify-me-c36";
  expect((await saveEntry(request, token, PAST, 2, note)).ok()).toBe(true);
  await expect.poll(() => notification.state.requests.length).toBe(1);
  const call = notification.state.requests[0];
  expect(call?.method).toBe("POST");
  expect(call?.url).toBe("/v1/notifications");
  expect(call?.contentType).toContain("application/json");
  expect(call?.body).toContain(note);
});
