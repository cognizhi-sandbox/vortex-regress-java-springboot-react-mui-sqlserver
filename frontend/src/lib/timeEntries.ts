import { z } from "zod";

import { ApiError, apiFetch } from "./api";

/** What the form holds: the browser's text, before it is checked. */
export interface EntryValues {
  date: string;
  hours: string;
  note: string;
}

/** An entry as the backend answers it. */
export const savedEntrySchema = z.object({
  id: z.number(),
  date: z.string(),
  hours: z.number(),
  note: z.string().nullish(),
});
export type SavedEntry = z.infer<typeof savedEntrySchema>;

const problemSchema = z.object({
  title: z.string().optional(),
  detail: z.string().optional(),
  requestId: z.string().optional(),
});

/** The note as the database stores it: trimmed, runs of spaces collapsed to one. */
export function tidyNote(note: string): string {
  return note.replace(/ {2,}/g, " ").trim();
}

/** Saves a new entry. `key` is the submission's Idempotency-Key: the same key on a retry. */
export async function createTimeEntry(values: EntryValues, key: string): Promise<SavedEntry> {
  const note = values.note.trim() === "" ? {} : { note: values.note };
  const res = await apiFetch("time-entries", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify({ date: values.date, hours: Number(values.hours), ...note }),
  });
  if (!res.ok) {
    const problem = problemSchema.safeParse(await res.json().catch(() => ({})));
    const found = problem.success ? problem.data : {};
    throw new ApiError(
      found.detail ?? `The entry could not be saved (HTTP ${String(res.status)}).`,
      res.status,
      found.title,
      found.requestId,
    );
  }
  return savedEntrySchema.parse(await res.json());
}
