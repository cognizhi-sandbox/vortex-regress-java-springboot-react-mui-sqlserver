---
ticket: CGNZ101-T-0009
---
# Fix note

**Root cause.** The record-time-entry tests checked that things happen (a form is shown, 24.5 hours is refused, a save goes to the entries page) but not what is shown or sent. Mutants in error text, the summary list, the locked-week wording and dates, the idempotency key, the request body, and in `RequestSizeFilter`, `TimeEntryException`, `WeekLock`, `TimeEntryProblems` and the controllers were never noticed. `TimeEntryForm.tsx` had 106 caught of 285 mutants.

**Fix.** Tests only; no production code, no mutation configuration and no locked acceptance test changed.
- `frontend/src/pages/TimeEntryForm.states.test.tsx` (new): exact copy, hints, ids and aria state; the error summary and its short reasons; hours boundaries (0, 0.01, 24, 24.01, padded); note tidying and the 500 limit; the request body; locked-week alert and date message (Monday, Sunday, across a year); other refusals; no-connection state; idempotency key reuse, change and the fallback.
- `frontend/src/lib/timeEntries.test.ts`: `tidyNote`, the fallback message, problem shape, content type, bad answer.
- `backend/src/test/java/com/example/app/web/RequestSizeFilterTest.java` (new): which requests are filtered, the 16 KB limit with and without a declared length, the 413 body and request id, replay of the body.
- `backend/src/test/java/com/example/app/time/TimeEntryBehaviourTest.java` (new): refusal statuses and messages, `WeekLock`, problem details, service save/key/lock/update/hash paths, `WeekLockController`, `TimeEntryController`, Notification timeouts.

CODE-REVIEW: self-review — no sub-agent run; diff is tests only (no production code): checked that tests assert exact values, use no sleeps, restore fake timers and mocks, and that the lint and format gates pass; no findings to fix, none rejected.
