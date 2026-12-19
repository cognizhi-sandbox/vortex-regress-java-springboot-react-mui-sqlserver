# Answer 3: Scope: in and out

**Question.** What is in scope for Time entries, and what is out? The brief names exactly two features, built in this order after the site shell: (1) Record a time entry, (2) Review entries (own table and chart, Everyone's entries for Admin, holiday marks, week lock). Is this the full scope, with each feature kept whole, and is anything explicitly out (for example editing or deleting entries, approvals, exports, other countries' rules)?

**Answer.** In scope: two features only, kept whole and built in order. 1) Record a time entry: Date, Hours, Note form with Save, browser and server validation (hours >0 and <=24, date not in the future), database-side note tidying, Notification service call on save, 1-second save response, health, saved-entries Prometheus metric and a log line per save. 2) Review entries: own entries newest first in a sortable table, hours-per-day chart from a database view, Admin-only Everyone's entries control, public holidays of the user's country from the Holidays service on the chart, Admin week lock through a stored procedure. Sign-in and roles sit under the product's own capability, not the site shell. Out of scope: anything the brief does not name, such as approvals, exports and other integrations.

**Answered by.** the autopilot policy (no person read it)

## Facts

- scope.features: record a time entry, review entries
- scope.feature_split: none, each feature whole
- scope.out: approvals, exports, anything not named in the brief
- holidays.source: Holidays service v3, GET /api/v3/PublicHolidays/{year}/{countryCode}
- notification.target: Notification service v1, POST /v1/notifications

## Statements it records

- The product delivers exactly two features after the site shell, in order: Record a time entry, then Review entries.
- Each feature is built whole and is not split into smaller features.
- Approvals, exports and any behaviour the brief does not name are out of scope.
