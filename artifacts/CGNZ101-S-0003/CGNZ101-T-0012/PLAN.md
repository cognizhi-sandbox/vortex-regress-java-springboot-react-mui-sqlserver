# PLAN — CGNZ101-T-0012 Review entries

Change: `cgnz101-i-0003-review-entries`. Read its `design.md` first (including "Planning findings", which lists what already exists and spec discrepancies D1 to D8); steps cite it.

## Objective
Deliver the whole change in tasks.md order: data model, backend, frontend. One agent, one run; backend steps land and pass before the frontend step.

## Steps
1. Data model (design.md "Data", D1-D3, D6): add view `daily_totals(owner, entry_date, total_hours)` and the two `time_entry` indexes; add stored procedure `lock_week(@week_start, @locked_by)` (normalise to Monday, insert, THROW a distinct error when already locked, no unlock procedure). Qualify with `{schema}`, separate with `GO`. Regenerate `db/schema.sql` if an entity or index annotation changes. Test: `@SpringBootTest` on `TestDatabase` (view total 7 for 3+4; procedure on a Wednesday gives that Monday; trigger refuses a save in the week).
2. Backend (design.md "Components", "Interfaces"): extend `EntryController` with an owner name for scope=all (D4); add `DailyTotalsController` for `GET /api/daily-totals` (view, scope, 92-day and size limits, holidays flag); make `WeekLockController` call `lock_week` and keep its 201/409 answers; add `holidays` package `HolidaysClient` (RestClient, address `VORTEX_INTERFACE_URL_HOLIDAYS_V3`, timeout/retry/jitter/error mapping in one place, "unavailable" result, one log line, counter tagged `holidays.v3`); country from the token claim, else a configured default. `@PreAuthorize` as today; a Reader asking `scope=all` gets 403. Tests: `@WebMvcTest` with `AdminSignInTest` and `ReaderSignInTest` (TestIssuer), WireMock for the client (success, retry then success, down, timeout), controller tests for limits and 403.
3. Frontend (design.md "Components"): `ReviewEntriesPage` at `/review-entries` replacing the placeholder in `frontend/src/routes.tsx`, in `RequireSignIn`; MUI X Data Grid sorted date descending and sortable by column; MUI X Chart of hours per day with holiday marks and a text alternative; a notice when `holidaysAvailable` is false; "Everyone's entries" switch rendered for Admin only; Owner column when on; lock-week action with date pick and confirm, then confirmation; shared empty and error states. Data through `apiFetch()`, TanStack Query and Zod. Tests: Vitest and Testing Library; Playwright `e2e/review-entries.spec.ts`.

## Fixed interface contracts
- `GET /api/entries?scope=own|all&page&size`: unchanged ordering and paging; rows `{id, owner, ownerName, date, hours, note}`; `scope=all` 403 for a Reader.
- `GET /api/daily-totals?scope=own|all&from&to&page&size`: answers `{content:[{date, owner, totalHours}], page, size, totalElements, totalPages, holidays:[{date,name}], holidaysAvailable}`; span at most 92 days and size at most 100, else 400 problem details.
- `POST /api/week-locks` body `{date}`: Admin only, 201 `{weekStart, lockedBy}`, 409 when already locked; no other method exists on that path.
- Holidays: `GET /api/v3/PublicHolidays/{year}/{countryCode}` only.

## File/module ownership
- Backend: `backend/src/main/java/com/example/app/time/**`, `com/example/app/holidays/**` (new), `config/SecurityConfig.java`, `application*.properties`, `db/objects.sql`, `db/schema.sql`, backend tests.
- Frontend: `frontend/src/pages/ReviewEntries*`, `frontend/src/routes.tsx`, `frontend/src/lib/` helpers, their tests, `e2e/review-entries.spec.ts`.
- Locked acceptance tests under `tests/acceptance/` are never edited. Root docs are not in scope.

## Design reference
Mockups in `artifacts/CGNZ101-S-0003/design/` (see `MANIFEST.md`), all route `/review-entries`: Reader own entries (MCK-15, 1440; MCK-16, 390), Admin Everyone's entries on (MCK-17/18), lock confirm and confirmation (MCK-19/20), Holidays unavailable (MCK-21/22), no entries yet (MCK-23/24). Render the route beside each mockup to check.

## Definition of Done
AC-1 to AC-15 of this ticket; backend, frontend and e2e suites green; `db/schema.sql` regenerated if changed.
