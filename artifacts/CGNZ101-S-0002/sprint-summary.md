---
artifact: sprint-summary
spec: 1
status: complete
author_role: planning
sprint: CGNZ101-S-0002
capability brief: CGNZ101-I-0002
branch: vortex/sprint/cgnz101-s-0002-5aafbd48
upstream: [artifacts/CGNZ101-S-0002/SPRINT-PLAN.md, artifacts/CGNZ101-S-0002/qa-test-report.md]
---

# Sprint summary — CGNZ101-S-0002

Goal: "CGNZ101-I-0002: Record a time entry". Outcome: delivered; integration QA passed with no defect in this capability.

## Tickets

| Key | Type | Title | Outcome |
| --- | --- | --- | --- |
| CGNZ101-T-0006 | Planning | Sprint planning | Done: change, PLAN.md, mockups, tagged tasks |
| CGNZ101-T-0007 | FEATURE | Record a time entry | Done and merged; all 23 linked cases pass |
| CGNZ101-T-0008 | Validation | Integration QA | Done: verdict proceed (`qa-test-report.md`) |
| CGNZ101-T-0009 | Fix | QA mutation round | Done: tests only, no production change (`CGNZ101-T-0009/fix-note.md`) |
| CGNZ101-T-0010 | Task | Sprint close bundle | This file and `release-notes.md` |

## What shipped

- Record a time entry form (Date, Hours, Note, Save) at `/record-time-entry`, reachable from the rail and the landing page, with browser checks mirroring the server rules and a return to the Entries page after a good save.
- `POST /api/time-entries` and owner-only `PUT /api/time-entries/{id}`; the database tidies the note, refuses locked weeks (Monday to Sunday) and writes audit rows.
- Notification call (`notification.v1`) after commit, tolerated on failure and logged; saved-entry counter, one log line per save, health signals.
- Detail: `artifacts/CGNZ101-S-0002/CGNZ101-T-0007/summary.md`.

## Divergence from plan

- `GET /api/entries`, `POST /api/week-locks` (Admin) and a public `/actuator/prometheus` were added beyond PLAN.md because locked acceptance specs needed them. They overlap with the later change `cgnz101-i-0003-review-entries`, which plans an `audit_log` table and a `lock_week` procedure; planning must reconcile these with the `audit_record` table and week-lock controller built here.
- Idempotency-Key is optional on POST because locked specs post without it; the form always sends one.
- A QA mutation round (T-0009) was needed to strengthen the feature's tests.

## Verification

Verdict proceed: `verify-full` exit 0 and the Record a time entry acceptance specs passed. See `artifacts/CGNZ101-S-0002/qa-test-report.md` and `integration-test-result.md`. Review entries specs and `[CGNZ101-C-0006]` fail because that later capability is not built.

## Defects Raised

None.

## Retrospective

Went well:
- One FEATURE owned the whole change; QA found no defect.
- Mockups were measured against the built pages, with only shell chrome and sample data left over.

Could improve:
- The first tests asserted that things happen, not what is shown or sent; the mutation round caught it. Assert exact copy and request bodies from the start.
- Locked specs needed endpoints outside the sprint's plan; check locked specs for unplanned endpoints during planning.
- `test-perf` could not run in the QA container, so no latency figure was recorded.

## Compliance / Control Evidence

| Control | Evidence | Location | Status | Exception |
| --- | --- | --- | --- | --- |
| Acceptance criteria verified | QA report | `artifacts/CGNZ101-S-0002/qa-test-report.md` | Satisfied | — |
| Defects resolved or recorded | Resolution record | `artifacts/CGNZ101-S-0002/integration-defects-resolution.md` | Satisfied | — |
| Save-latency measurement | Not run (no built jar in container) | `artifacts/CGNZ101-S-0002/qa-test-report.md` | Not evidenced | Proving run is left to CI |
