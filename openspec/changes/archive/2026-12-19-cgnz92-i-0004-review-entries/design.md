## Components

- Backend (`backend/`, package `com.example.app.entry`): `EntryController` (list own entries, Admin-only list of all, paged with a stated maximum page size), `WeekLockController` (`POST` lock, `@PreAuthorize("hasRole('Admin')")`), `DailyTotalsController`, `HolidayClient`.
- Frontend (`frontend/`): review page wrapped in `RequireSignIn`; MUI X Data Grid (sortable, default newest first), MUI X Charts bar chart, "Everyone's entries" toggle rendered only when the token has the Admin role. All calls via `apiFetch()` with Zod schemas and TanStack Query.

## Data

- View `daily_totals` (user id, entry date, sum of hours) in `db/objects.sql`; the chart reads it, never the page.
- Table `locked_weeks` (Monday date, primary key) as a JPA entity; schema regenerated into `db/schema.sql`.
- Stored procedure `lock_week(@monday)` in `db/objects.sql`: inserts the Monday only if absent, so locking twice has no effect. The application calls it; the Monday is computed from any date in the week.
- Entry add/change is refused when the entry date's Monday is in `locked_weeks` (checked on the server; a database trigger in `objects.sql` backs it).

## Interfaces

- Holidays service `holidays.v3`: `GET /api/v3/PublicHolidays/{year}/{countryCode}` through one `RestClient` client with timeout and bounded retries, address from `VORTEX_INTERFACE_URL_HOLIDAYS_V3`. Country is the profile country claim, else the product-setting default. On failure the API returns the totals with no holidays and a flag; the chart shows a short notice.

## Performance

Own-entries query is indexed on user id and date to meet the one-second budget.

## Rules this capability touches

- ACC-001/ACC-002: all endpoints need sign-in; lock and all-entries are Admin-only on the server.
- ACC-003: locking writes an audit record.
- API-103/API-104: problem details errors; lists are paged with a maximum size.
- API-106/ARC-105/AVL-002: Holidays client has timeout, safe retries with backoff, configured in one place.
- DATA-102: view, procedure and table are committed versioned files.
