import { z } from "zod";

import { apiFetch, ApiError } from "./api";

const entrySchema = z.object({
  id: z.number(),
  userId: z.string(),
  entryDate: z.string(),
  hours: z.number(),
  note: z.string(),
  createdAt: z.string(),
});
export type Entry = z.infer<typeof entrySchema>;

const pageSchema = z.object({
  content: z.array(entrySchema),
  page: z.number(),
  size: z.number(),
  totalElements: z.number(),
});
export type EntryPage = z.infer<typeof pageSchema>;

const totalsSchema = z.object({
  days: z.array(z.object({ date: z.string(), hours: z.number() })),
  holidays: z.array(z.object({ date: z.string(), name: z.string() })),
  holidaysAvailable: z.boolean(),
});
export type Totals = z.infer<typeof totalsSchema>;

export interface EntryQuery {
  everyone: boolean;
  page: number;
  size: number;
  sort: { field: string; dir: "asc" | "desc" } | null;
}

async function ok(res: Response, what: string): Promise<Response> {
  if (!res.ok) {
    throw new ApiError(`${what} (HTTP ${String(res.status)}).`, res.status);
  }
  return res;
}

/** One page of entries: the caller's own, or everyone's (Admin only). */
export async function fetchEntries(q: EntryQuery): Promise<EntryPage> {
  const params = new URLSearchParams({ page: String(q.page), size: String(q.size) });
  if (q.sort) params.set("sort", `${q.sort.field},${q.sort.dir}`);
  const path = q.everyone ? "time-entries/all" : "time-entries";
  const res = await ok(
    await apiFetch(`${path}?${params.toString()}`),
    "The entries could not be read",
  );
  return pageSchema.parse(await res.json());
}

/** The caller's hours per day and the public holidays of the period. */
export async function fetchTotals(from: string, to: string): Promise<Totals> {
  const res = await ok(
    await apiFetch(`daily-totals?from=${from}&to=${to}`),
    "The daily totals could not be read",
  );
  return totalsSchema.parse(await res.json());
}

/** Locks the week of the date (Admin only); answers the week's Monday. */
export async function lockWeek(date: string): Promise<string> {
  const res = await ok(
    await apiFetch("weeks/lock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date }),
    }),
    "The week could not be locked",
  );
  return z.object({ monday: z.string() }).parse(await res.json()).monday;
}
