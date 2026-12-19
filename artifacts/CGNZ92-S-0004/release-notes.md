---
artifact: release-notes
spec: 1
status: complete
author_role: planning
sprint: CGNZ92-S-0004
capability brief: CGNZ92-I-0004
branch: vortex/sprint/cgnz92-s-0004-44982ec9
upstream: [artifacts/CGNZ92-S-0004/qa-test-report.md]
---

# Release notes — CGNZ92-S-0004

## Added

- Review entries page, opened from the left navigation and the landing page card: your entries newest first, sortable by every column, paged.
- Hours per day chart: one bar per day with the day's total, worked out by the database (`GET /api/daily-totals`).
- Holiday marks on the chart for your country (profile `country` claim, else the product default). If holidays can't be loaded, the chart shows hours only with a short notice.
- Admin only: an Everyone's entries control (`GET /api/time-entries/all`) and Lock a week (`POST /api/weeks/lock`), which locks the Monday-to-Sunday week around a chosen date. Locking again does nothing and gives no error. A Reader is refused by the server.
- Empty, loading and failed states use the shared frames; the empty state offers Record hours.
- Metric `weeks_locked` and a log line per lock (who, which Monday).

## Changed

- Adding an entry dated in a locked week is refused with 409; the database also refuses inserts and updates in a locked week.

## Upgrade notes

- The database gains table `locked_weeks`, view `daily_totals`, procedure `lock_week` and trigger `time_entry_locked_week` (`db/schema.sql`, `db/objects.sql`).
- New setting `app.default-country` (from `DEFAULT_COUNTRY`, default NL) and the Holidays address `app.integration.holidays.url`, read from `VORTEX_INTERFACE_URL_HOLIDAYS_V3` first.

## Not included

- The locked-week marker on rows, the "Open" chip in the lock dialog, and person names in the table.

## Verification

PASS, see `artifacts/CGNZ92-S-0004/qa-test-report.md`.

## Compliance / Control Evidence

| Control / policy | Evidence produced | Location | Status | Exception |
| --- | --- | --- | --- | --- |
| Release verified | Integration QA report | `artifacts/CGNZ92-S-0004/qa-test-report.md` | Satisfied | Acceptance warnings go to UAT |
