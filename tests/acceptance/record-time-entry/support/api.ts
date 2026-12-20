import { readFileSync } from "node:fs";
import { expect, type APIRequestContext, type APIResponse } from "@playwright/test";
import type { Idp, Who } from "./idp";

const day = (d: Date) => d.toISOString().slice(0, 10);

export const today = () => day(new Date());
export const tomorrow = () => day(new Date(Date.now() + 86_400_000));
export const daysAgo = (n: number) => day(new Date(Date.now() - n * 86_400_000));
export const shift = (date: string, days: number) =>
  day(new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000));

/** a Wednesday in 2005..2012, random so a re-run on a kept database finds its week unlocked */
export function randomWednesday(): { wed: string; monday: string } {
  const w = Math.floor(Math.random() * 400);
  const base = Date.UTC(2005, 0, 5) + w * 7 * 86_400_000;
  return { wed: day(new Date(base)), monday: day(new Date(base - 2 * 86_400_000)) };
}

export const auth = (idp: Idp, who: Who) => ({ Authorization: `Bearer ${idp.accessToken(who)}` });

export function postEntry(
  request: APIRequestContext,
  idp: Idp,
  who: Who,
  date: string,
  hours: number,
  note?: string,
): Promise<APIResponse> {
  // the field is the entry's date; both spellings are sent so the body fits the record's name
  const data: Record<string, unknown> = { date, entryDate: date, hours };
  if (note !== undefined) data.note = note;
  return request.post("/api/time-entries", { headers: auth(idp, who), data });
}

export function putEntry(
  request: APIRequestContext,
  idp: Idp,
  who: Who,
  id: unknown,
  date: string,
  hours: number,
  note = "changed",
): Promise<APIResponse> {
  return request.put(`/api/time-entries/${String(id)}`, {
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
  note?: string,
): Promise<Record<string, unknown>> {
  const res = await postEntry(request, idp, who, date, hours, note);
  expect(res.status(), await res.text()).toBeLessThan(300);
  return (await res.json()) as Record<string, unknown>;
}

export function rowsOf(body: unknown): Record<string, unknown>[] {
  if (Array.isArray(body)) return body as Record<string, unknown>[];
  const o = body as Record<string, unknown>;
  for (const k of ["content", "items", "entries", "data"]) {
    if (Array.isArray(o[k])) return o[k] as Record<string, unknown>[];
  }
  throw new Error(`no list in ${JSON.stringify(body)}`);
}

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

/** the application's console log, as lines */
export function logLines(): string[] {
  const file = process.env.ACCEPTANCE_BACKEND_LOG;
  if (!file) throw new Error("ACCEPTANCE_BACKEND_LOG is not set");
  return readFileSync(file, "utf8").split("\n");
}

/** the value of the saved-entries counter on the Prometheus endpoint */
export async function savedCounter(request: APIRequestContext): Promise<number> {
  const res = await request.get("/actuator/prometheus");
  expect(res.status()).toBe(200);
  const line = (await res.text())
    .split("\n")
    .find((l) => /^time_entries_saved(_total)?(\{|\s)/.test(l));
  expect(line, "counter time_entries_saved is exposed").toBeTruthy();
  return Number(line!.trim().split(/\s+/).pop());
}
