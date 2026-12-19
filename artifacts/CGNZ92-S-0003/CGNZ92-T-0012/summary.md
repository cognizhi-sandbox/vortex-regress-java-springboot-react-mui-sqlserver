---
ticket: CGNZ92-T-0012
---
# Summary — Record a time entry

CODE-REVIEW: self-review — the sub-agent was not started for this ticket; I reviewed the diff against the criteria: the user id comes only from the token, no update/delete mapping or repository method exists, the Notification call runs after commit on its own thread and only logs, the log line holds the user id only; fixed: the JDK HTTP client's h2c upgrade lost the request body, so the client is pinned to HTTP/1.1; rejected: none.

## What changed
- Backend: `timeentry` package (entity `time_entry`, insert-only repository, `POST /api/time-entries` for Admin or Reader, request validation, view), `ApiErrors` (400 problem details with field errors and `requestId`), `NotificationClient` (notification.v1, async after save, 3 s connect / 5 s read, failure logged without the note), counter `time_entries_saved`, one INFO log line with the user id. Trigger `time_entry_tidy_note` in `db/objects.sql` trims and collapses white space on insert; `db/schema.sql` regenerated; `app.integration.notification.url` setting.
- Frontend: `/record` form (Date, Hours, Note, Save) with a Zod schema and a small own resolver (no resolver package in the stack), validation summary, saved and save-failed states, "Before you save" aside; `lib/timeEntry.ts`; `e2e/record-time-entry.spec.ts`.

## Acceptance criteria
AC-1 (stored for user, tidied note, created time), AC-4, AC-5/6/7, AC-8/9, AC-10, AC-11, AC-12, AC-13, AC-14, AC-15 and AC-3 are covered by `TimeEntryTest`, `DatabaseObjectsTest` and `RecordPage.test.tsx`; AC-2 by the absence of any PUT/PATCH/DELETE mapping (`TimeEntryTest.hasNoEditOrDelete`) and the form's "can't be edited or deleted" note. Linked cases C-0024, C-0027, C-0028, C-0033, C-0034, C-0035, C-0036 have tests citing them.
Cases that read entries back through `GET /api/time-entries` (C-0022, C-0023, C-0025, C-0026, C-0029 to C-0032) wait for CGNZ92-I-0004 (spec discrepancy S1); their rules are proven in JUnit here.

## Rules
ACC-001/002: the endpoint needs a token and the Admin or Reader role. API-103: validation errors are problem details with request id. AVL-002: the Notification client has connect and read time limits. OBS: one log line per save, counter at `/actuator/prometheus`.

## Deviations
- Notification is sent on its own thread, so a slow service never delays the answer (one-second rule); the plan said "after commit".
- MCK-17 to MCK-24 differences left are listed in `design-check.md`.

## Verification
`node .vortex/check-versions.mjs && (cd backend && ./mvnw -B -q test) && (cd frontend && npm run typecheck && npm run lint && npm test) && npm run format:check && npm test`; results in the ticket comment. Platform red run 6a5086a2-8605-4d0d-b729-0ab23904e0ba.
