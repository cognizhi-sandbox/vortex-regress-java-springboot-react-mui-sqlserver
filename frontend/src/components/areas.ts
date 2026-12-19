/** The primary areas of the application: one entry here adds a link to the navigation. */
export const AREAS = [
  { key: "record", label: "Record a time entry", to: "/record" },
  { key: "review", label: "Review entries", to: "/review" },
] as const;
