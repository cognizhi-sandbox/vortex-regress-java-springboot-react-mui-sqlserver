---
artifact: tdd-test-result
spec: 1
status: complete
author_role: implementation
sprint: CGNZ101-S-0002
ticket: CGNZ101-T-0007
branch: vortex/feat/CGNZ101-T-0007-record-a-time-entry-ac4ae90c
upstream: [artifacts/CGNZ101-S-0002/CGNZ101-T-0007/PLAN.md]
---

# TDD result — CGNZ101-T-0007

## Test cases

| Test | Covers | Intent |
| --- | --- | --- |
| `time/TimeEntryApiTest`, `TimeEntryDatabaseTest`, `EntryScopeApiTest`, `AdminSignInTest`, `ReaderSignInTest` (backend) | C-0022 to C-0025, C-0028 to C-0044 | the API, the triggers, roles, ownership, scope, metric and log, through the whole application on the throwaway database |
| `time/NoteTextTest`, `NotificationClientTest`, `TimeEntryServiceTest`, `web/RequestIdFilterTest` (backend) | C-0028 to C-0033, C-0037, C-0038, C-0042 | unit tests of the note tidy, the client, the service flow and the request id filter |
| `pages/TimeEntryForm.test.tsx`, `lib/timeEntries.test.ts` (frontend) | C-0023 to C-0029, C-0033 | the form's fields, browser checks matching the server, save, locked-week refusal |

## Runs

- Red: run `915fcc2e-11a0-4f46-ba80-ddf4770bb45b`, valid. Already passing before the change: C-0036, C-0039, C-0040.
- Green: run `b170019e-09c3-45db-8df8-33e4ffe7e1b9`, valid, all 23 linked cases pass; the locked acceptance tests for the cases pass (acceptance run `9b92f6c8-d008-4bb2-8d9c-7c9b6e04554c`).
- Full gate at the green commit: `node .vortex/check-versions.mjs && (cd backend && ./mvnw -B -q test) && (cd frontend && npm run typecheck && npm run lint && npm test) && npm run format:check && npm test && npm run test:e2e` exits 0.

## Notes

- The base test class `TimeEntryApiBaseTest` and `frontend/src/lib/timeEntries.test.ts` were edited after red: the base class clears the database session's actor after each direct statement (a pooled connection kept it, hiding the "no actor" refusal); the Vitest file only had a lint fix (`bodyOf` instead of `String(body)`). No assertion was weakened.
- `DatabaseObjectsTest.theDropRemovesASchemaAndEveryObjectInIt` now also creates the three new tables, since `db/objects.sql` has triggers on them.
