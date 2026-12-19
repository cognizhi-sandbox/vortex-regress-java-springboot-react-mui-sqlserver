## Why

Users who record time entries need to look back at them. Owner's words: "The user sees their own entries newest first in a table they can sort", with a chart of total hours per day, public holidays marked, an Admin view of everyone's entries, and an Admin week lock after which no entry dated in that week can be added or changed.

## What changes

- A review page with a sortable table (newest first) and a chart of daily totals read from a database view.
- An Admin-only control labelled "Everyone's entries".
- Public holidays of the user's country on the chart, from the Holidays service v3 (`holidays.v3`).
- A stored procedure, called by the application, that locks a Monday-to-Sunday week; locked weeks block adding or changing entries dated in them.
- Loading a user's own entries follows the one-second budget used for saving.

## Out of scope

Editing or deleting entries by users (not allowed).
