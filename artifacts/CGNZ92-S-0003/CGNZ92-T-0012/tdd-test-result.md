---
ticket: CGNZ92-T-0012
---
# TDD result

## Test cases
- C-0024: `RecordPage.test.tsx` form shows Date, Hours, Note, Save.
- C-0027: `RecordPage.test.tsx` (browser) and `TimeEntryTest` (server): 0 and 25 hours.
- C-0028: same files: tomorrow's date.
- C-0033: `TimeEntryTest` save under one second, five times.
- C-0034: `TimeEntryTest` counter increases by one per save, not on a rejected one.
- C-0035: `TimeEntryTest` exactly one log line, with the user id, no note text.
- C-0036: `TimeEntryTest` WireMock receives `POST /v1/notifications` with the contract's body.
- Also: limits, 500/501 note, tidy note via SQL trigger (`DatabaseObjectsTest`), no edit or delete, Notification failure keeps the entry.

## Red run
Valid red run `6a5086a2-8605-4d0d-b729-0ab23904e0ba` at 2d0b289: all seven cases failed on assertions.

## Green run
See the green run id in the ticket comment.

## Notes
Earlier red attempts were invalid (a test compile error, an erroring SQL test moved to the green commit). A stale Vite lock in `frontend/node_modules/.vite/lock` blocks platform e2e reruns until deleted.
