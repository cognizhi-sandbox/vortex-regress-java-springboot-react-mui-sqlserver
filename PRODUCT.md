# Time entries (stack regression)

_PRD v5 · approved 2026-12-19 · by regress-stack-greenfield-179767190719908-lead@example.test. Published from the Design Workbench — edit it there, not here._

## Summary

Time entries lets signed-in people record the hours they worked on a date with a short note, then review their own entries in a sortable table and a chart of hours per day. An Admin can also review everyone's entries and lock a week. It is built as a site shell followed by exactly two features, each kept whole: Record a time entry, then Review entries.

## Context

This is a new product. There is no existing system and no data to migrate. People sign in through Microsoft Entra ID. The application talks to two outside systems only: the Notification service (`notification.v1`, Notification) and the Holidays service (`holidays.v3`, Holidays).

## Goals

- A signed-in user records hours for a date with a note (Date, Hours, Note, Save). Hours must be more than 0 and at most 24, the date cannot be in the future, and a note holds up to 500 characters. The browser and the server check the same rules.
- The database tidies the note (trims both ends, collapses runs of spaces) so every save path stores it the same way. Several entries for the same user and date are allowed.
- Each saved entry is sent to the Notification service (`notification.v1`, POST /v1/notifications). If that call fails or times out, the entry stays saved, the failure is logged and the user sees success.
- Saving answers within one second at the server. Loading a user's own entries follows the same budget.
- The application exposes a health endpoint without sign-in, a Prometheus metric counting saved entries, and one log line per save with no secrets and no personal data beyond the user id.
- A user reviews their own entries newest first in a sortable table and in a chart of total hours per day, taken from a database view.
- An Admin can switch the table to everyone's entries with a control labelled Everyone's entries. A Reader is not offered it and the server refuses it.
- The chart marks the public holidays of the user's country, read from the Holidays service (`holidays.v3`, GET /api/v3/PublicHolidays/{year}/{countryCode}). The country is the code in the signed-in user's profile claim, with a product setting as default. If the service is unavailable, the chart shows hours without marks and a short notice.
- An Admin can lock a Monday-to-Sunday week through a stored procedure the application calls. No entry dated in a locked week can be added or changed. Locking a locked week does nothing.
- Every page and API call needs sign-in. Admin and Reader roles come from the roles claim, and the server refuses Admin-only actions to a Reader with 403.
- A site shell gives a landing page, global navigation, a shared layout and shared empty, error and loading frames.

## Non-goals

- Editing or deleting saved entries by users.
- Approvals, exports and any other integration the brief does not name.
- Any system other than the Notification and Holidays services.
- Availability, concurrency or data-volume targets beyond the one-second save, health endpoint, saved-entries metric and per-save log line.
- Phased rollout, and migration of data.

## Users

- Reader: records and reviews their own entries only.
- Admin: does everything a Reader can, and also reviews everyone's entries and locks weeks.
- There is no anonymous access.

## User journeys

1. Reader records hours: Sign-in, Landing page, Record page (Date, Hours, Note, Save), confirmation of success.
2. Reader reviews hours: Sign-in, Landing page, Review page (own entries table and daily hours chart with holiday marks).
3. Admin reviews everyone: Sign-in, Landing page, Review page, Everyone's entries control, table of all users' entries.
4. Admin locks a week: Sign-in, Landing page, Review page, week lock action, confirmation.

## Capability map

- site-shell: landing page, global navigation, shared layout and shared state frames.
- product-access: sign-in through Microsoft Entra ID, Admin and Reader roles, server-side refusal of Admin-only actions, and the health endpoint.
- record-time-entry: the record form, validation, database note tidying, Notification call, one-second save, saved-entries metric and log line.
- review-entries: own entries table, daily totals chart from a database view, Everyone's entries for an Admin, holiday marks, and the Admin week lock.

## Screens

- Landing page: introduces the product and links to every primary area.
- Record page: form with Date, Hours, Note and a Save button.
- Review page: sortable entries table, hours-per-day chart with holiday marks, the Everyone's entries control for an Admin, and the week lock action for an Admin.
- Shared empty, error and loading frames used by every page.

## Constraints and assumptions

- Built and tested in GitHub Actions; run as a Docker image with Docker Compose and SQL Server 2022.
- Sign-in settings come from the environment. A preview uses a stand-in provider and staging uses Microsoft Entra ID (tenant 01db967d-fdb3-4a44-a78f-f39d17a86045).
- Released once to all users.
- A-1: the user's country is available from the signed-in profile or a product setting.
- A-2: editing or deleting a saved entry is not offered.
- A-3: no availability, concurrency or data-volume targets exist beyond those stated.
- A-4: a single application instance on one SQL Server database is enough.

## Open questions

- The manifest lists product-access, record-time-entry and review-entries; the site shell is added by the platform as capability 1 and is not in the manifest.

## Sources

The discovery interview answers, the requirement baseline v1 (27 in scope, 0 retired), and the approved specifications listed in `design/prd/sources.yaml`.
