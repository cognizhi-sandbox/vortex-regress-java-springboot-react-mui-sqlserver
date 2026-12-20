---
artifact: sprint-summary
spec: 1
status: complete
author_role: planning
sprint: CGNZ101-S-0003
capability brief: CGNZ101-I-0003
branch: vortex/sprint/cgnz101-s-0003-63ece869
upstream: [artifacts/CGNZ101-S-0003/SPRINT-PLAN.md, artifacts/CGNZ101-S-0003/qa-test-report.md]
---

# Sprint summary — CGNZ101-S-0003

Goal: "CGNZ101-I-0003: Review entries". Outcome: delivered; integration QA passed with no defect.

## Tickets

| Key | Type | Title | Outcome |
| --- | --- | --- | --- |
| CGNZ101-T-0011 | Planning | Sprint planning | Done: change, PLAN.md, mockups, tagged tasks |
| CGNZ101-T-0012 | FEATURE | Review entries | Done and merged; all 15 acceptance criteria covered (`CGNZ101-T-0012/summary.md`) |
| CGNZ101-T-0013 | Validation | Integration QA | Done: verdict pass (`qa-test-report.md`) |
| CGNZ101-T-0014 | Fix | QA mutation round | Done: tests only, no production change (`CGNZ101-T-0014/fix-note.md`) |
| CGNZ101-T-0015 | Task | Sprint close bundle | This file and `release-notes.md` |

## What shipped

- Review entries page at `/review-entries`, reachable from the rail and the landing card: own-entries table (newest first, sortable) and a daily-hours bar chart with a text alternative, shared empty and error states.
- `GET /api/daily-totals` reading the `daily_totals` database view; holiday marks from `holidays.v3` (country from the sign-in claim, else the configured default); the chart still draws without marks when the Holidays service fails.
- Admin only: Everyone's entries switch with an Owner column and cross-user totals (a Reader is refused with 403), and Lock a week through the `lock_week` stored procedure, which records Monday, Admin and time. There is no unlock.
- Detail: `artifacts/CGNZ101-S-0003/CGNZ101-T-0012/summary.md`.

## Divergence from plan

- `daily-totals` takes `from`/`to` as optional and defaults page size to 100, and the grid page size is 100, because locked acceptance tests call it that way.
- A new `owner_name` table was added so an Admin's list can name owners.
- Acceptance profile reads signing keys with no cache, since each locked spec file starts its own key pair.
- A QA mutation round (T-0014) was needed to strengthen the feature's tests.

## Verification

Verdict pass: `verify-full` exit 0, acceptance API 33 and browser 14 passed. See `artifacts/CGNZ101-S-0003/qa-test-report.md` and `integration-defects-resolution.md`. Design differences from the mockups are shell parts and sample data; two small ones (hours cells without " h" text, 100 rows per page) follow locked tests. The post-lock confirmation state was not measured.

## Defects Raised

None.

## Retrospective

Went well:
- One FEATURE owned the whole change; QA found no defect on the first run.
- Holiday failure handling and the 403 refusal are tested at both server and page level.

Could improve:
- Mutation score for review-entries was 60% at first and needed a test-only round (frontend raised to 78.5%; the backend gain was not measured). Assert exact copy and request bodies from the start.
- Locked tests again forced deviations from the plan (optional parameters, page size); check them against the plan during planning.
- Holiday answers are not cached; noted as a possible follow-up.

## Compliance / Control Evidence

| Control | Evidence | Location | Status | Exception |
| --- | --- | --- | --- | --- |
| Acceptance criteria verified | QA report, pass verdict | `artifacts/CGNZ101-S-0003/qa-test-report.md` | Satisfied | — |
| Defects resolved or recorded | Resolution record, none found | `artifacts/CGNZ101-S-0003/integration-defects-resolution.md` | Satisfied | — |
| Tests executed | TDD result | `artifacts/CGNZ101-S-0003/CGNZ101-T-0012/tdd-test-result.md` | Satisfied | — |
| Mutation score | Fix round, frontend 78.5% | `artifacts/CGNZ101-S-0003/CGNZ101-T-0014/fix-note.md` | Partly evidenced | Backend PIT not re-run |
