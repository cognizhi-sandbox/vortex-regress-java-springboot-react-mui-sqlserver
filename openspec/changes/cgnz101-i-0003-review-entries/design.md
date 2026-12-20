## Components

- Backend: `EntryController` (list own / list all, Admin only via `@PreAuthorize("hasRole('Admin')")`), `DailyTotalsController` (reads the view), `WeekLockController` (Admin only), `HolidaysClient` (Spring `RestClient`, address from `VORTEX_INTERFACE_URL_HOLIDAYS_V3`, timeout, bounded retry, failure mapped to an empty list).
- Frontend: a Review page behind `RequireSignIn` with an MUI X Data Grid (default sort date descending), an MUI X Chart of hours per day with holiday marks, the "Everyone's entries" switch (rendered only for Admin), and a lock-week action for Admin. Data goes through `apiFetch()` and TanStack Query, parsed with Zod.

## Data

- View `daily_totals(owner, entry_date, total_hours)` in `db/objects.sql`; the Admin view sums across owners in a query over the view.
- Table `week_lock(week_start, locked_by, locked_at)`; stored procedure `lock_week(@week_start, @locked_by)` normalises the date to its Monday, inserts the row, and refuses a week already locked. No unlock procedure exists. The entry save path checks `week_lock` (see the entry capability).
- Both objects use `{schema}`-qualified names and `GO` separators.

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
