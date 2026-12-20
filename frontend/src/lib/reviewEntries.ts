import { z } from "zod";

import { ApiError, apiFetch } from "./api";

/** One entry of a list, as GET /api/entries answers. `ownerName` is the owner's name, else their id. */
export const entryRowSchema = z.object({
  id: z.number(),
  owner: z.string(),
  ownerName: z.string(),
  date: z.string(),
  hours: z.number(),
  note: z.string().nullish(),
});
export type EntryRow = z.infer<typeof entryRowSchema>;

export const entryPageSchema = z.object({
  content: z.array(entryRowSchema),
  page: z.number().default(0),
  size: z.number().default(0),
  totalElements: z.number(),
  totalPages: z.number().default(0),
});
export type EntryPage = z.infer<typeof entryPageSchema>;

/** The chart's data as GET /api/daily-totals answers: hours per day, and the holidays to mark. */
export const dailyTotalsSchema = z.object({
  content: z.array(
    z.object({ date: z.string(), owner: z.string().nullish(), totalHours: z.number() }),
  ),
  holidays: z.array(z.object({ date: z.string(), name: z.string() })).default([]),
  holidaysAvailable: z.boolean().default(true),
  country: z.string().default(""),
});
export type DailyTotals = z.infer<typeof dailyTotalsSchema>;

export const weekLockSchema = z.object({
  weekStart: z.string(),
  lockedBy: z.string(),
  lockedAt: z.string(),
});
export type WeekLock = z.infer<typeof weekLockSchema>;

export type Scope = "own" | "all";

/** The chart shows this many days, ending today. */
export const CHART_DAYS = 28;

const problemSchema = z.object({
  title: z.string().optional(),
  detail: z.string().optional(),
  requestId: z.string().optional(),
});

async function failure(res: Response, what: string): Promise<ApiError> {
  const problem = problemSchema.safeParse(await res.json().catch(() => ({})));
  const found = problem.success ? problem.data : {};
  return new ApiError(
    found.detail ?? `${what} (HTTP ${String(res.status)}).`,
    res.status,
    found.title,
    found.requestId,
  );
}

export async function fetchEntries(scope: Scope, page: number, size: number): Promise<EntryPage> {
  const res = await apiFetch(`entries?scope=${scope}&page=${String(page)}&size=${String(size)}`);
  if (!res.ok) throw await failure(res, "The entries could not be loaded");
  return entryPageSchema.parse(await res.json());
}

export async function fetchDailyTotals(
  scope: Scope,
  from: string,
  to: string,
): Promise<DailyTotals> {
  const res = await apiFetch(`daily-totals?scope=${scope}&from=${from}&to=${to}&size=100`);
  if (!res.ok) throw await failure(res, "The daily totals could not be loaded");
  return dailyTotalsSchema.parse(await res.json());
}

/** Locks the week that holds `date`. There is no way to undo it, so there is no call for that. */
export async function lockWeek(date: string): Promise<WeekLock> {
  const res = await apiFetch("week-locks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ date }),
  });
  if (!res.ok) throw await failure(res, "The week could not be locked");
  return weekLockSchema.parse(await res.json());
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

interface Ymd {
  y: number;
  m: number;
  d: number;
}

function parse(iso: string): Ymd {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return { y: y ?? 1970, m: m ?? 1, d: d ?? 1 };
}

/** An ISO date moved by whole days, in the calendar (no time zone, no daylight saving). */
export function addDays(iso: string, days: number): string {
  const { y, m, d } = parse(iso);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Today in the browser's own calendar, as yyyy-MM-dd. */
export function todayLocal(): string {
  const n = new Date();
  return `${String(n.getFullYear())}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}

function weekday(iso: string): string {
  const { y, m, d } = parse(iso);
  return DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] ?? "";
}

/** "18 Dec" */
export function shortDay(iso: string): string {
  const { m, d } = parse(iso);
  return `${String(d)} ${MONTHS[m - 1] ?? ""}`;
}

/** "Fri 18 Dec" */
export function dayWithWeekday(iso: string): string {
  return `${weekday(iso)} ${shortDay(iso)}`;
}

/** "Fri 18 Dec 2026" */
export function fullDay(iso: string): string {
  return `${dayWithWeekday(iso)} ${String(parse(iso).y)}`;
}

/** The Monday and the Sunday of the week that holds a date. */
export function weekOf(iso: string): { monday: string; sunday: string } {
  const { y, m, d } = parse(iso);
  const back = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
  const monday = addDays(iso, -back);
  return { monday, sunday: addDays(monday, 6) };
}

/** "Mon 14 Dec – Sun 20 Dec 2026" */
export function weekRange(iso: string): string {
  const { monday, sunday } = weekOf(iso);
  return `${dayWithWeekday(monday)} – ${fullDay(sunday)}`;
}

/** "14–20 Dec 2026", or "28 Dec 2026 – 3 Jan 2027" across a month end. */
export function weekTitle(iso: string): string {
  const { monday, sunday } = weekOf(iso);
  const a = parse(monday);
  const b = parse(sunday);
  if (a.y !== b.y) return `${shortDay(monday)} ${String(a.y)} – ${shortDay(sunday)} ${String(b.y)}`;
  if (a.m !== b.m) return `${shortDay(monday)} – ${shortDay(sunday)} ${String(b.y)}`;
  return `${String(a.d)}–${String(b.d)} ${MONTHS[b.m - 1] ?? ""} ${String(b.y)}`;
}

/** "23 Nov – 20 Dec 2026" */
export function rangeLabel(from: string, to: string): string {
  const a = parse(from);
  const b = parse(to);
  return a.y === b.y
    ? `${shortDay(from)} – ${shortDay(to)} ${String(b.y)}`
    : `${shortDay(from)} ${String(a.y)} – ${shortDay(to)} ${String(b.y)}`;
}

/** "Sun 20 Dec 2026 at 14:32", in the browser's time zone. */
export function stamp(instant: string): string {
  const t = new Date(instant);
  const iso = `${String(t.getFullYear())}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  const time = `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
  return `${fullDay(iso)} at ${time}`;
}

/** 7 -> "7 hours", 1 -> "1 hour", 7.5 -> "7.5 hours". */
export function hoursText(hours: number): string {
  return `${String(hours)} ${hours === 1 ? "hour" : "hours"}`;
}
