import type { FieldErrors, Resolver } from "react-hook-form";
import { z } from "zod";

import { apiFetch, ApiError } from "./api";

export const NOTE_MAX = 500;

/** The browser's form values: everything the person typed, as text. */
export interface EntryForm {
  date: string;
  hours: string;
  note: string;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** A date as YYYY-MM-DD in the browser's own time zone. */
export function isoDate(d: Date): string {
  return `${String(d.getFullYear())}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function today(): string {
  return isoDate(new Date());
}

const DAY = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** "20 Dec 2026" for an ISO date. */
export function shortDate(iso: string): string {
  const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
  return DAY.format(new Date(y, m - 1, d));
}

const LONG_DAY = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** "Fri 18 Dec 2026" for an ISO date. */
export function longDate(iso: string): string {
  const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
  return LONG_DAY.format(new Date(y, m - 1, d)).replace(",", "");
}

export const HOURS_MESSAGE = "Enter more than 0 and at most 24 hours.";

/** The same hours, date and note rules the server enforces. */
export const entrySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose today or an earlier date.")
    .refine((d) => d <= today(), {
      error: (issue) =>
        typeof issue.input === "string"
          ? `Choose today or an earlier date. ${shortDate(issue.input)} is in the future.`
          : "Choose today or an earlier date.",
    }),
  hours: z
    .string()
    .transform((h) => h.trim().replace(",", "."))
    .refine(
      (h) => /^\d{1,2}(\.\d{1,2})?$/.test(h) && Number(h) > 0 && Number(h) <= 24,
      HOURS_MESSAGE,
    ),
  note: z.string().max(NOTE_MAX, {
    error: (issue) =>
      typeof issue.input === "string"
        ? `Keep the note to ${String(NOTE_MAX)} characters. It's ${String(issue.input.length - NOTE_MAX)} over.`
        : `Keep the note to ${String(NOTE_MAX)} characters.`,
  }),
});

/** react-hook-form's resolver for entrySchema (the project adds no resolver package). */
export const entryResolver: Resolver<EntryForm> = (values) => {
  const parsed = entrySchema.safeParse(values);
  if (parsed.success) return { values, errors: {} };
  const errors: FieldErrors<EntryForm> = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0];
    if (field === "date" || field === "hours" || field === "note") {
      errors[field] ??= { type: issue.code, message: issue.message };
    }
  }
  return { values: {}, errors };
};

const savedSchema = z.object({
  id: z.number(),
  userId: z.string(),
  entryDate: z.string(),
  hours: z.number(),
  note: z.string(),
  createdAt: z.string(),
});
export type SavedEntry = z.infer<typeof savedSchema>;

/** Saves an entry through POST /api/time-entries. */
export async function saveEntry(form: EntryForm): Promise<SavedEntry> {
  const res = await apiFetch("time-entries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      entryDate: form.date,
      hours: Number(form.hours.trim().replace(",", ".")),
      note: form.note,
    }),
  });
  if (!res.ok) {
    throw new ApiError(`The entry could not be saved (HTTP ${String(res.status)}).`, res.status);
  }
  return savedSchema.parse(await res.json());
}
