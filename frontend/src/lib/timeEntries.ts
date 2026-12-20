export class VortexNotImplemented extends Error {
  constructor() {
    super("VortexNotImplemented");
  }
}

/** What the form sends, as the backend's POST and PUT /api/time-entries take it. */
export interface EntryValues {
  date: string;
  hours: string;
  note: string;
}

/** An entry as the backend answers it. */
export interface SavedEntry {
  id: number;
  date: string;
  hours: number;
  note?: string;
}

export function createTimeEntry(_values: EntryValues, _key: string): Promise<SavedEntry> {
  return Promise.reject(new VortexNotImplemented());
}
