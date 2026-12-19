---
artifact: ticket-plan
spec: 1
status: complete
author_role: planning
sprint: CGNZ92-S-0004
ticket: CGNZ92-T-0016
capability brief: CGNZ92-I-0004
---

# Plan — CGNZ92-T-0016 Review entries

Change: `cgnz92-i-0004-review-entries`. Read its `design.md` first, then the delta spec and `test-cases.md`.

## Objective

One implementation run delivers the whole change: backend (`backend/`), frontend (`frontend/`), tests. System design component built: Spring Boot (api), React (web_app), SQL Server, Holidays (`holidays.v3`). Stack components: Spring MVC, Spring Data JPA, Spring Security, RestClient, MUI X Data Grid, MUI X Charts, TanStack Query, Zod, JUnit, WireMock, Vitest, Playwright. Backend work lands first, then the frontend that calls it (one ticket, in this order).

## Codebase findings

- `backend/.../timeentry/` holds `TimeEntry` (insert-only, no setters), `TimeEntryRepository`, `TimeEntryController` (`POST /api/time-entries`), `TimeEntryView`. `account/CurrentUser` gives subject and `isAdmin()`. `web/ApiErrors` and `config/ProblemDetailsHandlers` give problem details with request id. `integration/NotificationClient` is the pattern for an outside client (JDK HTTP/1.1, timeouts, base URL from `app.integration.*.url`).
- `db/objects.sql` holds the `time_entry_tidy_note` trigger, with `{schema}` and `GO` separators; `db/schema.sql` is regenerated from entities.
- `frontend/src/pages/ReviewPage.tsx` and `EveryonesEntriesPage.tsx` are placeholders on routes `/review` and `/review/all`; `components/` has `EmptyFrame`, `ErrorFrame`, `LoadingFrame`, `PageHeader`; `lib/timeEntry.ts` and `lib/api.ts` (`apiFetch`, `fetchMe`) exist.
- No holidays client, daily totals, locked weeks or country setting exists. CI already runs on pull requests to `vortex/**` (`.github/workflows`), so no CI phase.

## Steps

1. Data model (tasks 1.1, 1.2): entity `LockedWeek` (`locked_weeks`, Monday date as primary key); view `daily_totals` (user id, entry date, sum of hours) and procedure `lock_week(@monday)` (insert only if absent) in `db/objects.sql`; trigger refusing INSERT or UPDATE of a `time_entry` row whose week's Monday is in `locked_weeks`; run `regenerate-schema` and commit `db/schema.sql`. Cite design.md "Data".
2. Backend (tasks 2.1 to 2.4): endpoints below; `POST /api/time-entries` answers 4xx problem details for a locked week; the Monday is computed in Java from any date; the Holidays client follows design.md "Interfaces" (timeout, bounded retries with backoff and jitter on GET only, one place); lock writes an audit record (ACC-003) through a log line plus a counter at minimum, or an audit table if the existing record has one.
3. Frontend (tasks 3.1, 3.2): `ReviewPage` (Data Grid sorted by date descending by default, sortable columns, paging with a stated maximum, "Everyone's entries" control only when `fetchMe` roles contain Admin, switching the table to `/api/time-entries/all`), `DailyTotalsChart` (MUI X Charts bars, holiday marks, short notice when `holidaysAvailable` is false), Admin "Lock week" date picker with confirmation, empty state "Record hours" using the shell frames. Build to the mockups.
4. Tests (task 4.1): JUnit with `@WebMvcTest` and `AdminSignInTest` / `ReaderSignInTest` style classes (copy `config/TokenCheckTest`), WireMock for Holidays (200, 500, timeout), `@SpringBootTest` on the throwaway database for the view, procedure and trigger, a one-second load test, Vitest for page and chart, a Playwright spec in `e2e/`.

## Fixed interface contracts (the frontend codes against these; the paths are the ones the locked acceptance specs in `tests/acceptance/review-entries/` assume)

- `GET /api/time-entries?page&size&sort` (Admin or Reader): the caller's entries, newest first by default, `size` at most 100. Answer `{content:[{id,entryDate,hours,note,createdAt}], page, size, totalElements}`.
- `GET /api/time-entries/all?...` (Admin only; Reader answers 403): same shape plus `userId` on each row.
- `GET /api/daily-totals?from=YYYY-MM-DD&to=YYYY-MM-DD` (Admin or Reader): `{days:[{date,hours}], holidays:[{date,name}], holidaysAvailable:boolean}`; days come from the `daily_totals` view for the caller. On a Holidays failure `holidays` is empty and `holidaysAvailable` is false.
- `POST /api/weeks/lock` body `{date}` (Admin only; Reader answers 403): locks the Monday-to-Sunday week of the date; answers 200 `{monday}` whether or not already locked.
- `POST /api/time-entries` into a locked week answers 409 problem details; `PUT`/`PATCH`/`DELETE /api/time-entries/{id}` stay unmapped.
- Country: JWT claim `country` (upper-case ISO code), else setting `app.default-country` (`DEFAULT_COUNTRY`, default `NL`). Holidays address: `app.integration.holidays.url` from `VORTEX_INTERFACE_URL_HOLIDAYS_V3`. Holidays call: `GET /api/v3/PublicHolidays/{year}/{countryCode}`.

## File and module ownership

- Backend: `backend/src/main/java/com/example/app/timeentry/**` (new `LockedWeek`, `LockedWeekRepository`, `WeekLockController`, `DailyTotalsController`, list endpoints in a new `EntryListController`, `TimeEntryController` locked-week check), `backend/src/main/java/com/example/app/integration/HolidayClient.java`, `backend/src/main/resources/db/objects.sql`, `db/schema.sql`, `application.properties`, `backend/src/test/java/**`.
- Frontend: `frontend/src/pages/ReviewPage.tsx`, `EveryonesEntriesPage.tsx` (redirect or reuse), `frontend/src/components/**` new chart and lock components only, `frontend/src/lib/**` (new `entries.ts`), their `*.test.tsx`, `e2e/review-entries.spec.ts`, `stack.versions.yaml` only if a stack component is missing.
- Never edit locked acceptance tests or root docs.

## Design reference

Exports in `artifacts/CGNZ92-S-0004/design/` (see `MANIFEST.md`). Reader own entries (MCK-25, 1440; MCK-26, 390) and holidays unavailable with no entries (MCK-31, MCK-32): route `/review`. Admin Everyone's entries (MCK-27, MCK-28): route `/review` with the control on (or `/review/all`). Lock a week confirmation (MCK-29, MCK-30): the dialog opened from `/review` as Admin.

## Spec discrepancies

- D1: design.md names package `com.example.app.entry`; the code uses `com.example.app.timeentry`. Build in `timeentry`.
- D2: the spec says an entry is "changed", but no update operation exists (a saved entry is immutable, Record a time entry). The lock rule is enforced on insert in the server and on insert and update by the database trigger; the acceptance spec's `PUT` is answered by the unmapped route and the trigger still backs a direct update.
- D3: the spec names no endpoint paths or claim name; this plan adopts those the locked acceptance specs assume.
- D4: the Spring Boot component list asks one ticket per service; the sprint instruction requires one FEATURE owning the whole change, so the order is backend first, frontend second inside this ticket.

## Definition of Done

AC-1 to AC-15 of the ticket, the contracts above, regenerated `schema.sql`, and the locked review-entries acceptance specs passing where their stand-ins allow.
