---
ticket: CGNZ92-T-0016
---
# Summary — Review entries

CODE-REVIEW: self-review — no sub-agent was started; I checked the diff against the criteria: every endpoint needs a token and the Admin-only ones carry `@PreAuthorize`; the lock rule is enforced both by a 409 check on the server and by a database trigger; the Holidays call is a GET with a time limit, three tries and backoff with jitter in one client; a Holidays failure never fails the totals. Fixed during the run: lock-week tests shared weeks and a lazy `MockMvcTester` request that was never sent (tests now assert each add). Rejected: none.

## What changed
- Database: table `locked_weeks` (entity `LockedWeek`, `schema.sql` regenerated); view `daily_totals`, procedure `lock_week` (inserts the Monday only if absent) and trigger `time_entry_locked_week` (refuses insert or update in a locked week) in `db/objects.sql`.
- Backend: `EntryListController` (`GET /api/time-entries`, Admin-only `/all`, paged, size at most 100, newest first), `DailyTotalsController` (`GET /api/daily-totals`, view totals plus holidays and `holidaysAvailable`; country from the `country` claim else `app.default-country`), `WeekLockController` (`POST /api/weeks/lock`, Admin only, log line and counter as audit), locked week answers 409 on `POST /api/time-entries`, `HolidayClient` (holidays.v3), settings in `application.properties`.
- Frontend: `ReviewPage` (chart card with holiday chips and the unavailable notice, Data Grid with server sort and paging, Admin "Everyone's entries" control and "Lock a week" dialog, empty state), `DailyTotalsChart`, `LockWeekDialog`, `lib/entries.ts`; `e2e/review-entries.spec.ts`.

## Acceptance criteria
All 15 are covered by `ReviewEntriesTest` (server) and `ReviewPage.test.tsx` (browser); the cases C-0010, C-0011, C-0013 (browser journeys) are covered in Vitest here and by the locked Playwright specs. C-0022, C-0023, C-0025, C-0026, C-0029 to C-0032 already passed at red (behaviour from CGNZ92-T-0012); their tests now live in `ReviewEntriesTest`.

## Rules
ACC-001/002: sign-in needed, Admin-only endpoints refuse a Reader with 403. ACC-003: lock writes a log line (who, which Monday) and increments `weeks_locked`. API-103/104: problem details; lists paged with a stated maximum. API-106/ARC-105/AVL-002: Holidays timeout, bounded retries with backoff and jitter, one place. DATA-102: view, procedure and trigger are committed files.

## Deviations
- The mockups' "Locked week" row marker and person names are not built (no such data in the API); see `design-check.md`.
- Chart and grid use MUI X defaults where the mockup drew its own.

## Verification
`node .vortex/check-versions.mjs && (cd backend && ./mvnw -B -q test) && (cd frontend && npm run typecheck && npm run lint && npm test) && npm run format:check && npm test`; results in the ticket comment. Platform red run f719af2f-77f5-49fd-9b1d-570e9570bc70.
