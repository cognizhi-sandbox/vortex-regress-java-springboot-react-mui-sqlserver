import { expect, type APIRequestContext, type APIResponse } from "@playwright/test";
import type { Idp, Who } from "./idp";

const day = (d: Date) => d.toISOString().slice(0, 10);

/** a date `n` days before today (always in the past, never in an old locked week) */
export const daysAgo = (n: number) => day(new Date(Date.now() - n * 86_400_000));

/** a Wednesday in 2015..2022, random so a re-run on a kept database finds its week unlocked */
export function randomWednesday(): { wed: string; monday: string; sunday: string } {
  const w = Math.floor(Math.random() * 400);
  const base = Date.UTC(2015, 0, 7) + w * 7 * 86_400_000;
  return {
    wed: day(new Date(base)),
    monday: day(new Date(base - 2 * 86_400_000)),
    sunday: day(new Date(base + 4 * 86_400_000)),
  };
}

export const shift = (date: string, days: number) =>
  day(new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000));

export const auth = (idp: Idp, who: Who) => ({ Authorization: `Bearer ${idp.accessToken(who)}` });

export function postEntry(
  request: APIRequestContext,
  idp: Idp,
  who: Who,
  date: string,
  hours: number,
  note = "acceptance",
): Promise<APIResponse> {
  // the field is the entry's date; both spellings are sent so the body fits the record's name
  return request.post("/api/time-entries", {
    headers: auth(idp, who),
    data: { date, entryDate: date, hours, note },
  });
}

export async function createEntry(
  request: APIRequestContext,
  idp: Idp,
  who: Who,
  date: string,
  hours: number,
): Promise<{ id: unknown }> {
  const res = await postEntry(request, idp, who, date, hours);
  expect(res.status(), await res.text()).toBeLessThan(300);
  return (await res.json()) as { id: unknown };
}

export function rowsOf(body: unknown): Record<string, unknown>[] {
  if (Array.isArray(body)) return body as Record<string, unknown>[];
  const o = body as Record<string, unknown>;
  for (const k of ["content", "items", "entries", "data", "totals", "dailyTotals"]) {
    if (Array.isArray(o[k])) return o[k] as Record<string, unknown>[];
  }
  throw new Error(`no list in ${JSON.stringify(body)}`);
}

export const entryDate = (r: Record<string, unknown>) => String(r.date ?? r.entryDate ?? "").slice(0, 10);

export async function listEntries(
  request: APIRequestContext,
  idp: Idp,
  who: Who,
  scope: "own" | "all" = "own",
): Promise<Record<string, unknown>[]> {
  const res = await request.get(`/api/entries?scope=${scope}&page=0&size=100`, {
    headers: auth(idp, who),
  });
  expect(res.status(), await res.text()).toBe(200);
  return rowsOf(await res.json());
}

export const lockWeek = (request: APIRequestContext, idp: Idp, who: Who, date: string) =>
  request.post("/api/week-locks", { headers: auth(idp, who), data: { date } });
