---
artifact: summary
spec: 1
status: complete
author_role: implementation
sprint: CGNZ101-S-0002
ticket: CGNZ101-T-0007
branch: vortex/feat/CGNZ101-T-0007-record-a-time-entry-ac4ae90c
upstream: [artifacts/CGNZ101-S-0002/CGNZ101-T-0007/PLAN.md]
---

# Summary — CGNZ101-T-0007 Record a time entry

## What changed

- Data: entities `TimeEntry`, `WeekLock`, `AuditRecord`, `TimeEntryIdempotency` (with the entry indexes) and a regenerated `db/schema.sql`. `db/objects.sql` holds the triggers: note tidy, locked-week refusal (error 50002, Monday-start weeks) and the audit rows, all needing the session actor (`sp_set_session_context`, error 50003 without it). Audit rows hold owner, date and hours, never the note.
- Backend (`com.example.app.time`): `POST /api/time-entries` (Idempotency-Key optional, 1 to 64 chars) and `PUT /api/time-entries/{id}` (owner only), Bean Validation, problem details with `requestId` (`TimeEntryProblems`), `NotificationClient` for notification.v1 (2 s connect, 5 s read, one attempt, called after commit, failure logged once), counter `time_entries_saved`, one log line per save, `RequestIdFilter`, 16 KB `RequestSizeFilter`, graceful shutdown, 5 s Hikari and query limits.
- Added beyond `PLAN.md` because the locked specs for C-0039, C-0043 and C-0044 need them: `GET /api/entries?scope=own|all&page&size` (size at most 100, 403 for a Reader asking `all`), `POST /api/week-locks` (Admin only, 409 when already locked), and `/actuator/prometheus` on the public list (the locked metric spec reads it with no token).
- Frontend: `TimeEntryForm` at `/record-time-entry` behind `RequireSignIn`, React Hook Form with a Zod resolver mirroring the server rules, TanStack mutation through `apiFetch`, one Idempotency-Key per submission (new key when the values change after a failure), the locked-week and field-error states and the mobile layout of the mockups.

## Acceptance criteria

All 23 linked cases (C-0022 to C-0044) pass in the recorded green run and in the locked acceptance suite for them.

## Deviations and decisions

- D1 (`PLAN.md`): Notification client uses 2 s connect, 5 s read, set once in the client.
- D2: audit is the trigger-written `audit_record`; no `TimeEntryAudit` entity.
- Idempotency-Key is optional on POST: the locked specs POST without it; the form always sends one.
- The entries list, week lock and public Prometheus path belong to the later change `cgnz101-i-0003-review-entries`, which plans an `audit_log` table and a `lock_week` procedure: planning should reconcile it with the `audit_record` table and the `week_lock` controller built here.
- Rejected review points: a race between an Admin lock and an in-flight save (a trigger read under READ COMMITTED; rare, follow-up if it matters), a server/browser time-zone gap on "today" (the server's date decides), and exotic `hours` exponents (16 KB body limit applies).

## Verification

- `verify-full` equivalent (versions, backend tests, typecheck, lint, Vitest, Prettier, root tests, Playwright e2e): exit 0.
- Locked acceptance suite for the record-time-entry capability, `api` and `browser` projects run on their own: 21 and 4 tests pass.
- Design check: `design-check.md` (six mockups measured, differences left named).

CODE-REVIEW: sub-agent — fixed concurrent same-key saves (replay instead of 500), lock-creation race (409), and a new Idempotency-Key when values change after a failure; rejected the lock/save race, the time-zone gap and the exponent point with the reasons above.
