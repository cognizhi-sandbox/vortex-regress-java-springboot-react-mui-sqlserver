# Time entries (stack regression)

_PRD v5 · approved 2026-12-20 · by regress-stack-greenfield-179778982455378-lead@example.test. Published from the Design Workbench — edit it there, not here._

## Summary

Time entries lets signed-in people record the hours they worked on a date with a short note, look back at their entries in a sortable table and a daily-hours chart, and lets Admins review everyone's entries and lock finished weeks so they never change. It is built as a site shell followed by exactly two features, in this order: Record a time entry, then Review entries. Each feature is kept whole.

## Context

A new product. There is no existing system and nothing to migrate; the discovery interview with the Business Owner is the only input. The product talks to two outside systems only: Notification (`notification.v1`), told on each save, and Holidays (`holidays.v3`), read for public-holiday marks on the chart. No payroll or other internal system is involved. People sign in with Microsoft Entra ID.

## Goals

- People record their daily hours in under a minute through a form with Date, Hours and Note fields and a Save button.
- Each entry is stored consistently: the database trims the note and collapses runs of spaces, whichever way the entry is saved. Hours are above 0 and at most 24 with up to two decimals; the date is not in the future; browser and server apply the same rules; the note is optional, at most 500 characters after tidying; each entry is checked on its own.
- Saving answers within one second. The application reports its health, exposes a Prometheus-readable counter of saved entries, and writes one log line per save.
- When an entry is saved, the Notification service (`notification.v1`, POST /v1/notifications) is told. If it fails, the entry is still saved and the failure is logged.
- A user sees their own entries newest first in a sortable table, and a chart of total hours per day read from a database view.
- The chart marks the public holidays of the user's country from the Holidays service (`holidays.v3`, GET /api/v3/PublicHolidays/{year}/{countryCode}). The country comes from the sign-in country claim, with a configured default when it is missing. The chart still shows, without marks, if the Holidays service is unavailable.
- An Admin can switch the table to everyone's entries with a control labelled Everyone's entries; the table then shows the owner's name in an extra column and the chart sums across users. A Reader is not offered the control and the server refuses a Reader's request for others' entries.
- An Admin can lock a week (Monday to Sunday) through a stored procedure the application calls, which records the week's Monday, who locked it and when. From then on no entry dated in that week can be added or changed; the refusal carries a clear message. A lock is final.
- Only an entry's owner may change it, and only while its week is unlocked.
- Forms and tables are keyboard-usable with labelled fields (WCAG 2.2 AA) and work in current evergreen browsers.

## Non-goals

- Deleting entries.
- Exports.
- Approval workflows.
- Reminders.
- Any notification other than the one sent on save.
- Unlocking a week.
- A limit on total hours per day across several entries.
- Integration with payroll or any other internal system.
- Migration of existing data.

## Users

- Reader: records entries, sees and sorts their own entries and the daily chart. Sees no Everyone's entries control.
- Admin: does everything a Reader does, and also switches to everyone's entries and locks weeks.

Both sign in with Microsoft Entra ID; the roles Admin and Reader arrive in the roles claim. A few hundred users are expected.

## User journeys

1. Record an entry (Reader or Admin): Landing page, Record entry form (Date, Hours, Note, Save), back to Entries page.
2. Review own entries (Reader or Admin): Landing page, Entries page with table sorted newest first, sort by a column, read the daily-hours chart with holiday marks.
3. Review everyone's entries (Admin): Landing page, Entries page, turn on Everyone's entries, read the table with owner column and the summed chart.
4. Lock a week (Admin): Landing page, Entries page, lock a week by choosing a date, see the confirmation; later saves into that week are refused with a message on the Record entry form.

## Capability map

- site-shell: landing page, global navigation, shared page layout and shared empty and error state frames.
- record-time-entry: record a time entry with validation, database note tidying, locked-week refusal, Notification call on save, health, saved-entries metric, per-save log line, sign-in and roles.
- review-entries: own-entries sortable table, daily-hours chart from a database view with public-holiday marks, Admin Everyone's entries switch, Admin week lock by stored procedure.

## Screens

- Landing page: links to every primary area.
- Global navigation, header and footer: present on every page, with a link back to the landing page.
- Record entry form: Date, Hours, Note, Save.
- Entries page: sortable table of entries, daily-hours chart with public-holiday marks, Everyone's entries control (Admin only), week lock control (Admin only).
- Shared empty frame and shared error frame with retry.

## Constraints and assumptions

- Microsoft Entra ID, tenant 01db967d-fdb3-4a44-a78f-f39d17a86045, roles Admin and Reader from the roles claim.
- The database is SQL Server: it tidies the note, provides the daily-hours view (per user per day) and the lock stored procedure, and stores locked weeks.
- Entries are never deleted, so they are kept indefinitely.
- A week runs Monday to Sunday.
- Entra ID does not include a country claim by default; it may need to be configured, otherwise the default country is always used.
- Release: both features together, in order, through preview (stand-in sign-in provider), staging (Microsoft Entra ID) and production.

## Open questions

- The site shell is adopted as capability 1 although the build manifest lists only record-time-entry and review-entries.
- Whether the Entra ID tenant will be configured to issue a country claim.

## Sources

Distilled from the approved specification and the discovery interview answers; see provenance.
