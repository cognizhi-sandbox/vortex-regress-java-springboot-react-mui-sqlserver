export interface Area {
  key: string;
  /** The area's name on the landing page and in its page title. */
  label: string;
  /** The shorter name in the left rail. */
  navLabel: string;
  path: string;
  description: string;
  highlights: string[];
  /** The label of the landing card's call to action. */
  cta: string;
  /** The heading of the area's page. */
  pageTitle: string;
  pageDescription: string;
}

/** The primary areas. The landing page and the left rail both read this list: add an area here only. */
export const AREAS: Area[] = [
  {
    key: "record-time-entry",
    label: "Record a time entry",
    navLabel: "Record entry",
    path: "/record-time-entry",
    description:
      "Log the hours you worked on a date, with a short note. It takes less than a minute.",
    highlights: [
      "Date, hours and an optional note",
      "Up to 24 hours per entry, in steps as small as 0.01",
      "Entries in a locked week can't be added or changed",
    ],
    cta: "Record entry",
    pageTitle: "Record a time entry",
    pageDescription: "Log the hours you worked on a date.",
  },
  {
    key: "review-entries",
    label: "Review entries",
    navLabel: "Entries",
    path: "/review-entries",
    description:
      "See your entries newest first in a sortable table, and a chart of hours per day with public holidays marked.",
    highlights: [
      "Sort by date, hours or note",
      "Daily totals across all your entries",
      "Admins can also view everyone's entries and lock finished weeks",
    ],
    cta: "Open entries",
    pageTitle: "Entries",
    pageDescription: "Your time entries, newest first.",
  },
];
