## Why

People who record time entries need to look back at them. A user sees their own entries newest first in a sortable table, with a chart of total hours per day that marks public holidays of their country. An Admin can also review everyone's entries and lock a week so that it becomes final.

## What Changes

- A table of the user's own entries, newest first, sortable.
- An Admin-only control labelled "Everyone's entries" that shows all users' entries with an owner-name column and sums the chart across users.
- A chart of total hours per day, read from a database view.
- Public holiday marks from the Holidays service, using the user's country (sign-in country claim, configured default when missing). The chart still shows if the service is unavailable.
- An Admin-only week lock (Monday to Sunday) done by a stored procedure the application calls. A lock is final; there is no unlock.
