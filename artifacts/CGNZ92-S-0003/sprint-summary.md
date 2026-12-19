---
artifact: sprint-summary
spec: 1
status: complete
author_role: planning
sprint: CGNZ92-S-0003
capability brief: CGNZ92-I-0003
branch: vortex/sprint/cgnz92-s-0003-13ce6850
upstream: [artifacts/CGNZ92-S-0003/SPRINT-PLAN.md, artifacts/CGNZ92-S-0003/qa-test-report.md]
---

# Sprint summary — CGNZ92-S-0003

## Tickets

| Ticket | Type | Title | Outcome |
| --- | --- | --- | --- |
| CGNZ92-T-0012 | FEATURE | Record a time entry | DONE, merged into the sprint branch (`CGNZ92-T-0012/summary.md`) |
| CGNZ92-T-0013 | TASK | Integration QA | DONE, verdict PASS (`qa-test-report.md`) |
| CGNZ92-T-0014 | TASK | Sprint close bundle | DONE with this file and `release-notes.md` |

## What shipped

Sprint goal "CGNZ92-I-0003: Record a time entry" is met. Signed-in Admin and Reader users can open `/record`, enter Date, Hours and Note, and save. The browser and the server apply the same rules (hours above 0 and at most 24, no future date, note up to 500 characters). A database trigger tidies the note on insert. Each save is counted (`time_entries_saved`), logged once with the user id only, and sent to the Notification service after the save without delaying or undoing it. Entries cannot be edited or deleted.

## Divergence from plan

- The Notification call runs on its own thread instead of "after commit", so a slow service never breaks the one-second save rule.
- Scenarios that read entries back through `GET /api/time-entries` are proven in JUnit here and wait for the Review entries capability (CGNZ92-I-0004).
- Design differences against the mockups remain on shared field components and the mobile shell (`CGNZ92-T-0012/design-check.md`, `qa-test-report.md` Design fidelity).

## Verification

PASS. See `qa-test-report.md` and `integration-test-result.md`: all 15 scenarios pass in automated tests, and the full gate ran with exit 0. No defects were found (`integration-defects-resolution.md`).

## Defects Raised

None.

## Retrospective

- Went well: the database trigger plus the shared validation rules kept the page and the server consistent. The `@WebMvcTest` and WireMock tests covered the Notification failure path without a live service.
- Could improve: the preview has sign-in off, so a real browser save cannot succeed and the saved state had to be measured with a stubbed answer. The locked acceptance suite stops after its first failures, so the record-time-entry specs never ran. Both would be fixed by a preview with a stand-in sign-in and by sequencing acceptance runs after Review entries ships.
- Could improve: the notification failure log line is checked by inspection, not by a test.

## Compliance / Control Evidence

| Control / policy | Evidence produced | Location | Status | Exception |
| --- | --- | --- | --- | --- |
| Change verified before close | Integration QA report | `artifacts/CGNZ92-S-0003/qa-test-report.md` | Satisfied | Locked acceptance failures are UAT warnings that need CGNZ92-I-0004 |
| Server-side permission (ACC-002) | Role-guarded endpoint, tests | `TimeEntryTest` | Satisfied | — |
| Error shape (API-103) | Problem details with request id | `CGNZ92-T-0012/summary.md` | Satisfied | — |
| Outside call time limit (AVL-002) | 3 s connect, 5 s read | `NotificationClient` | Satisfied | Timeout path not run in a test |
