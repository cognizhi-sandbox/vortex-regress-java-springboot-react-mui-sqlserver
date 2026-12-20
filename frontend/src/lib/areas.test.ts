import { describe, expect, it } from "vitest";

import { AREAS } from "./areas";

describe("AREAS", () => {
  it("lists Record a time entry, then Review entries, with the copy the landing page and rail show", () => {
    expect(AREAS).toEqual([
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
        empty: {
          title: "Nothing here yet",
          message:
            "This part of the application is on its way. Head back to the landing page in the meantime.",
          cta: "Back to the landing page",
          to: "/",
        },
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
        empty: {
          title: "No time entries yet",
          message:
            "When you record the hours you worked, they appear here with a chart of your daily totals.",
          cta: "Record your first entry",
          to: "/record-time-entry",
        },
      },
    ]);
  });
});
