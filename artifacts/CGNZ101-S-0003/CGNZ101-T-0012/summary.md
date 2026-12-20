---
ticket: CGNZ101-T-0012
---
# Summary — Review entries

CODE-REVIEW: sub-agent — fixed: page overflow (page capped at 100000), Holidays calls no longer inside a DB transaction, concurrent double lock (SQL error 2627/2601) now answers 409; rejected: caching holiday answers (not required; noted as follow-up).

## What changed
- Data: view `daily_totals` and procedure `lock_week` (Monday normalisation, already-locked error 50004, audit actor set inside; no unlock) in `db/objects.sql`; new table `owner_name` (regenerated `db/schema.sql`) so an Admin's list names owners.
- Backend: `GET /api/daily-totals` (view, scope, 92-day and size-100 limits, holidays flag and country), `HolidaysClient` (holidays.v3, 3 attempts with jittered backoff, one place for timeouts, counter and log, "unavailable" result), `HolidayCountry`, `OwnerNames`, `EntryRow.ownerName`, `WeekLockController` calls `lock_week` and answers `lockedAt`, SecurityConfig matcher, `app.integration.holidays.*` settings, acceptance profile line for the stand-in on 9182.
- Frontend: `ReviewEntriesPage` at `/review-entries` (Data Grid, bar chart with holiday bands and text alternative, Admin switch, lock-week dialog and confirmation, shared error/empty frames), `lib/reviewEntries.ts`, theme token `grey.400`, `e2e/review-entries.spec.ts`.

## Deviations
- `daily-totals` takes `from`/`to` as optional (locked specs call it with neither: all dates, newest first) and defaults `size` to 100 (a 28-day chart needs more than 25).
- Page size default 100 and the empty frame inside the grid card: required by locked tests C-0009, C-0016, C-0020 (see design-check.md).
- Existing unit tests of `WeekLockController`/`TimeEntryController` constructors and the DatabaseObjectsTest mini-schema updated for the new signatures; routes.test updated (placeholder no longer at /review-entries).
- JWK cache: each locked spec file starts its own key pair under one key id; the acceptance profile reads keys from the stand-in with no cache (`app.security.jwk-cache-seconds=-1`, `config/ExpiringCache`, default unchanged elsewhere). Without it every file after the first got 401.

## AC coverage
All 15 AC covered by backend tests (DailyTotalsApiTest, WeekLockApiTest, EntryOwnerNameTest, HolidaysClientTest), frontend tests (ReviewEntriesPage.test.tsx) and the locked acceptance specs.

## Verification
See tdd-test-result.md. Design check: design-check.md.
- Review route is lazy-loaded (React.lazy with a Suspense fallback): the Data Grid and charts no longer load with every page; fixes the replay failure of the record-page e2e in CI.
