## Components

- Backend: `EntryController` (list own / list all, Admin only via `@PreAuthorize("hasRole('Admin')")`), `DailyTotalsController` (reads the view), `WeekLockController` (Admin only), `HolidaysClient` (Spring `RestClient`, address from `VORTEX_INTERFACE_URL_HOLIDAYS_V3`).
  - `HolidaysClient` sets its timeout (connect and read, at most 10 s in total per attempt), its retry rule and its error mapping in one place, the client's own configuration, never at a call site.
  - It retries only the idempotent `GET /api/v3/PublicHolidays/{year}/{countryCode}`, at most 3 attempts in all, waiting exponentially longer before each retry (for example 200 ms, then 400 ms) with a random jitter added to each wait.
  - When the attempts are exhausted or the call fails, the client reports a distinct "unavailable" result, not an empty list. The failure is logged once, at the client, with the interface key `holidays.v3` and the request identifier (identifiers only, no personal data), and counted in a Micrometer counter tagged with the interface key. The endpoint that serves the chart then answers with the daily totals and a flag `holidaysAvailable: false`, so the failure is neither swallowed nor turned into an error for the whole page.
- Frontend: a Review page behind `RequireSignIn` with an MUI X Data Grid (default sort date descending), an MUI X Chart of hours per day with holiday marks, the "Everyone's entries" switch (rendered only for Admin), and a lock-week action for Admin. When `holidaysAvailable` is false, the page still renders the grid and the chart and shows a short notice beside the chart that holiday marks are unavailable. Data goes through `apiFetch()` and TanStack Query, parsed with Zod.

## Data

- View `daily_totals(owner, entry_date, total_hours)` in `db/objects.sql`; the Admin view sums across owners in a query over the view.
- Table `week_lock(week_start, locked_by, locked_at)`; stored procedure `lock_week(@week_start, @locked_by)` normalises the date to its Monday, inserts the row, and refuses a week already locked. No unlock procedure exists. This is a limiting decision, recorded as a decision record in the project ARCHITECTURE.md under Key Decisions (GOV-101): locks can never be undone; reason: a locked week is the basis of review and must stay fixed; options rejected: an Admin-only unlock procedure (it would let a locked week change after review) and a lock with an expiry (same reason). The entry save path checks `week_lock` (see the entry capability).
- Table `audit_log(id, occurred_at, actor, action, target_table, target_key, detail)` in the schema, written from the database and not from application code (SEC-112, ACC-003). `lock_week` inserts its audit row in the same transaction as the `week_lock` row, and a trigger on the entry table writes one row for every insert, update and delete of an entry, so no code path that changes data can skip it. The actor is the signed-in user, passed to the database session by the application (for example `sp_set_session_context`) and never taken from a request field.
- The application's database account holds INSERT and SELECT only on `audit_log`, with no UPDATE, DELETE or ALTER, so the application cannot alter or delete audit records. Only the schema-owning release account, which does not serve requests, can maintain the table.
- Each audit row is also written to the log stream of the hosting platform: the application logs the audit event as a structured JSON line on standard output with the request identifier, containing identifiers only and no personal data (OBS-102).
- All objects use `{schema}`-qualified names and `GO` separators, in `db/schema.sql` and `db/objects.sql`.

Rules this section touches: GOV-101 (limiting decision recorded in Key Decisions), SEC-112 and ACC-003 (database-written, insert-only audit, mirrored to the platform log), SEC-117 (application account has only the rights it needs), OBS-102 (audit line on standard output, no personal data).

## Interfaces

- `GET /api/entries?scope=own|all&page&size`: `page` is zero-based, `size` defaults to 25 and has a maximum of 100. A `size` above 100 is refused with a 400 problem-details response; it is never silently reduced. Order is fixed: `entry_date desc, id desc`. The own-scope query is served by an index on `time_entry(owner, entry_date desc, id desc)`; the all-owners scope by an index on `time_entry(entry_date desc, id desc)`. `scope=all` returns 403 for a Reader. Entries carry an owner name for the Admin view.
- `GET /api/daily-totals?scope=own|all&from&to&page&size`: `from` and `to` are required dates and the span between them is at most 92 days; a longer span is refused with a 400 problem-details response. `page` is zero-based, `size` defaults to 25 and has a maximum of 100; a larger `size` is refused with a 400. Order is fixed: `entry_date desc, owner`. The view is served by the same `time_entry(owner, entry_date)` index for own scope and `time_entry(entry_date)` for all-owners scope. `scope=all` is Admin only.
- `POST /api/week-locks` (Admin only), body `{date}`; calls the stored procedure.
- Holidays: `GET /api/v3/PublicHolidays/{year}/{countryCode}` (interface `holidays.v3`). The country comes from the sign-in country claim, else the configured default.
- Errors: one `@RestControllerAdvice` handler maps every error to an RFC 9457 problem-details body. Each body includes the request identifier (the same one carried in the logs) and never a stack trace or an internal name.

## Rules this capability touches

- ACC-001/ACC-002: every endpoint needs sign-in; Admin checks happen on the server.
- API-104: lists take a page and a bounded size.
- API-106/ARC-105/AVL-002: one place configures timeout, retry and error mapping for the Holidays client.
- API-103: problem details errors.
- DATA-102: view and procedure are versioned in `db/objects.sql`.
- A11Y-001: chart has a text alternative and the table is keyboard operable.

## Planning findings (sprint CGNZ101-S-0003)

Codebase read before decomposing: `backend/.../time/{EntryController,WeekLockController,TimeEntryRepository,WeekLock,AuditRecord}`, `db/objects.sql`, `db/schema.sql`, `frontend/src/{routes.tsx,pages,components}`, `tests/acceptance/review-entries/**`, `.github/workflows`.

### Already built by the Record a time entry change (reuse, do not rebuild)
- `GET /api/entries?scope=own|all&page&size` (`EntryController`), `POST /api/week-locks` (`WeekLockController`, Admin only), `week_lock` and `audit_record` tables with triggers (`time_entry_rules`, `time_entry_audit_delete`, `week_lock_audit`), the locked-week refusal in the `time_entry_rules` trigger (error 50002), request-id filter, problem details, `/review-entries` route as a placeholder page.

### Spec discrepancies
- D1: design.md says the lock is done by a stored procedure `lock_week`; the built `WeekLockController` saves a JPA entity and has no procedure. R-0008 requires the procedure. Build `lock_week` in `db/objects.sql` (Monday normalisation, insert, refuse an already locked week with a distinct error, actor from `SESSION_CONTEXT`) and make the controller call it. Keep the 201 body and the 409 "already locked" answer the locked specs read.
- D2: design.md names a new `audit_log` table written by `lock_week` and entry triggers. `audit_record` already exists and its triggers already audit `time_entry` and `week_lock` (both written by the database, insert-only intent). Do not add `audit_log`; keep `audit_record`. The insert-only grant for the application account stays a deployment concern (SEC-117), not a schema change here.
- D3: design.md puts the `week_lock` table in this change; it exists. Task 1.1 adds only the `daily_totals` view and the indexes named under Interfaces, and checks the table matches `(week_start, locked_by, locked_at)`.
- D4: `EntryController` returns `owner` as the token subject; the Admin view needs an owner NAME (scenario "Admin switches"). Resolve it from the user table where known, else show the subject; do not change the list ordering or paging contract.
- D5: `/api/week-locks` is hidden from nothing but is listed under Interfaces as `POST` only. No `DELETE`, `PUT` or `PATCH` may exist (R-0009).
- D6: `tasks.md` has no line for the indexes, the 92-day and page-size refusals or the daily-totals scope rules, though design.md requires them. They fall under 1.1 and 2.2.
- D7: one FEATURE holds both services (platform rule), although the stack plan prefers a ticket per service; backend steps land first.
- D8: the ARCHITECTURE.md Key Decisions entry for "a lock is final" is written by planning in this ticket (see ARCHITECTURE.md), so no implementation ticket touches a root doc.

### Test-harness phase
Locked acceptance specs `tests/acceptance/review-entries/{api,e2e}` already exist and fail until this change ships; they are the oracle and are never edited. Add: JUnit (`@WebMvcTest` per role `AdminSignInTest`/`ReaderSignInTest` style with `TestIssuer`, WireMock for `HolidaysClient` incl. retry and soft failure, `@SpringBootTest` on `TestDatabase` for the view, procedure and trigger), Vitest and Testing Library for the page, a Playwright spec `e2e/review-entries.spec.ts`. Run the `regenerate-schema` extra after any entity change.

### CI phase
None needed: `.github/workflows` already runs on pushes and pull requests to `vortex/**`.
