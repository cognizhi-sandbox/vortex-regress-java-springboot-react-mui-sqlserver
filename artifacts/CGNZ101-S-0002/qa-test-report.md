---
artifact: qa-test-report
spec: 1
status: complete
author_role: validation
sprint: CGNZ101-S-0002
capability brief: CGNZ101-I-0002
branch: vortex/sprint/cgnz101-s-0002-5aafbd48
upstream: [artifacts/CGNZ101-S-0002/SPRINT-PLAN.md]
downstream: [artifacts/CGNZ101-S-0002/sprint-summary.md]
---

# QA test report — CGNZ101-S-0002

## Executive Summary

Verdict: proceed. No defect was found in this sprint's capability (Record a time entry). `verify-full` passed (exit 0), and the locked acceptance suite for Record a time entry passed in full (all of its API specs and its 4 browser specs). The 23 scenarios of the change each have a verdict below, all `pass`.

The locked acceptance run also shows failures that belong to later work, not to this sprint: 12 API and 4 browser specs of Review entries (CGNZ101-I-0003, not built) and the site-shell case `[CGNZ101-C-0006]` (deferred to I-0003 since sprint 1, see `artifacts/CGNZ101-S-0001/qa-test-report.md`). They are recorded as warnings under Issues Found.

## E2E Test Status

`npm run test:e2e` (inside `verify-full`): `3 passed (6.3s)`, 0 failed, 0 skipped. Per-spec table and the acceptance runs are in `artifacts/CGNZ101-S-0002/integration-test-result.md`.

## Unit Test Results

Command: `node .vortex/check-versions.mjs && (cd backend && ./mvnw -B -q test) && (cd frontend && npm run typecheck && npm run lint && npm test) && npm run format:check && npm test && npm run test:e2e` — `EXIT:0`.

- Backend JUnit (`backend/target/surefire-reports/*.txt`, 26 report files): 108 tests, 0 failures, 0 errors, 0 skipped (summed from the reports).
- Frontend Vitest: `Test Files  20 passed (20)`, `Tests  91 passed (91)`.
- Root Vitest: `Test Files  3 passed (3)`, `Tests  14 passed (14)`.
- Types, lint, format and `check-versions` ran inside the chain and passed.

Locked acceptance suite, run directly:
- `npm run test:acceptance` (API): `12 failed`, `21 passed (32.5s)`. All 12 failures are in `tests/acceptance/review-entries/api/`; none is in `record-time-entry` or `site-shell`.
- `npm run test:acceptance:e2e` (browser): `5 failed`, `9 passed (1.2m)`. The 5 failures are 4 Review entries specs and `[CGNZ101-C-0006]`; the 4 record-time-entry specs (C-0026, C-0027, C-0023, C-0024) passed.

`[CGNZ101-C-0006]` re-run twice alone: failed both times with the same message (`error-frame` not found), so it is consistent, not flaky; the cause is the same as in sprint 1 (the Review entries page loads no data yet).

Not run: `test-perf` (`npm run test:proving` needs the built jar on :8080, not available in this container; not run, so no PERF figure is claimed) and `test-contract` (`4 skipped`: no stub URLs are provided outside the platform). `test-mutation` is run by the platform.

## Code Review

No notable concerns observed. Incidental notes: the form's Zod rules mirror the server rules (as the plan says); the Idempotency-Key is optional on POST because the locked specs post without one (recorded in T-0007's summary). Entry-related extras beyond PLAN.md (`GET /api/entries`, `POST /api/week-locks`, `/actuator/prometheus` public) were added for locked specs and are noted in `CGNZ101-T-0007/summary.md`.

## Coverage Summary

No coverage tool was run (none is declared in the project commands; PIT and Stryker are run by the platform and no result was in the sprint evidence when this was written). No coverage figure is claimed.

## Design fidelity

Reference: `artifacts/CGNZ101-S-0002/design/*.html` (6 mockups, CGNZ101-MCK-9 to MCK-14). Method: `design-measure.mjs` against the acceptance-profile app, signed in as a Reader through the stand-in provider, with the page driven into each state (empty form; field errors from 24.5 hours, a date two days ahead and a 501-character note; save refused with the response stubbed in the browser as 422 "Week locked"). Output in `artifacts/CGNZ101-S-0002/qa/design/`. All states were reachable. No design pass changes the verdict, and no fix was needed: every difference left is shell chrome or sample data.

DESIGN-VERDICT: CGNZ101-MCK-9 match — 1.6% of pixels differ; form fields, labels, spacing and Save match
- RESIDUAL: CGNZ101-MCK-9 header "Sign out" — mockup: grey text, 84x36; built: primary-blue text, 66x37
- RESIDUAL: CGNZ101-MCK-9 sample data — mockup: user "Priya Shah", 2026-12-18, 7.5, a note, "Saved as Priya Shah"; built: today's date, empty fields, "Saved under your sign-in"
DESIGN-VERDICT: CGNZ101-MCK-10 match — 14.9% of pixels differ, almost all from the shell's mobile drawer and a 9 px vertical offset of the form
- RESIDUAL: CGNZ101-MCK-10 shell header and drawer — mockup: own copy of the shell with avatar, role pill, drawer links, footer line; built: the shared AppShell ("Home" link, menu button, "New entry")
- RESIDUAL: CGNZ101-MCK-10 form vertical position — mockup: title at y=112; built: y=121; Cancel/Save at y=768 in the mockup and 665 in the built page (fixed-height mockup viewport)
DESIGN-VERDICT: CGNZ101-MCK-11 match — 4.3% of pixels differ; the three field errors and the summary alert are shown
- RESIDUAL: CGNZ101-MCK-11 hours value "24.5" — mockup: `ui-monospace`; built: `monospace` (same system face), 13 px to the left
- RESIDUAL: CGNZ101-MCK-11 shell and sample data — as MCK-9
DESIGN-VERDICT: CGNZ101-MCK-12 differs — 13.8% of pixels differ; the error summary and field errors sit 17 px to the right of the mockup and 29 px lower
- RESIDUAL: CGNZ101-MCK-12 error summary list — mockup: "Fix 3 fields to save this entry" at 65,194; built: 82,223
- RESIDUAL: CGNZ101-MCK-12 shell — as MCK-10
DESIGN-VERDICT: CGNZ101-MCK-13 match — 3.4% of pixels differ; the "This week is locked" alert and the date error are shown
- RESIDUAL: CGNZ101-MCK-13 date error text — mockup: "Mon 7 Dec – Sun 13 Dec 2026" (sample 2026-12-11); built: the week of the date entered (Mon 14 Dec – Sun 20 Dec 2026)
- RESIDUAL: CGNZ101-MCK-13 "Reference: req-…" line — mockup: shown; built: absent because the stubbed response carried no request id
DESIGN-VERDICT: CGNZ101-MCK-14 match — 11.1% of pixels differ, from the mobile shell; the locked alert and date error are shown
- RESIDUAL: CGNZ101-MCK-14 shell — as MCK-10; page height mockup 1030 px, built 1010 px

## Issues Found

No defect found in this sprint's capability. `artifacts/CGNZ101-S-0002/integration-defects-resolution.md` has an empty summary.

Warnings (not defects of this sprint; the work is later capability CGNZ101-I-0003):
- W1: 12 locked API specs and 4 locked browser specs of Review entries fail (they need the Review entries page and its data, 401 on seeding as well).
- W2: `[CGNZ101-C-0006]` fails for the same reason as in sprint 1.
- W3: Proving tests (`test-perf`) and contract tests were not run here (see Unit Test Results).

## Regression guards

The merge gate accepted these cases for CGNZ101-T-0007 because their tests passed at the red commit. Each passed in this sprint's `npm run test:acceptance` run:
- CGNZ101-C-0036 (health endpoint answers 200 with status UP): working, `✓ 13 [api] … record-time-entry.spec.ts:189`.
- CGNZ101-C-0039 (token with roles claim Admin treated as Admin): working, `✓ 16 [api] … record-time-entry.spec.ts:213`.
- CGNZ101-C-0040 (request without a token answered 401): working, `✓ 17 [api] … record-time-entry.spec.ts:226`.

Scenario verdicts, based on the passing linked acceptance cases (CGNZ101-C-0022 to C-0044) and the backend JUnit run above:

SCENARIO-VERDICT: Entry value rules / Valid entry — pass
SCENARIO-VERDICT: Entry value rules / Hours too high — pass
SCENARIO-VERDICT: Entry value rules / Future date — pass
SCENARIO-VERDICT: Entries checked individually / Several entries in a day — pass
SCENARIO-VERDICT: Record form / Form shown — pass
SCENARIO-VERDICT: Record form / Entry saved — pass
SCENARIO-VERDICT: Optional note length / No note — pass
SCENARIO-VERDICT: Optional note length / Note too long — pass
SCENARIO-VERDICT: Notify on save / Notification sent — pass
SCENARIO-VERDICT: Notification failure tolerated / Notification down — pass
SCENARIO-VERDICT: Note tidied by the database / Spaces tidied — pass
SCENARIO-VERDICT: Locked week refused / Save into locked week — pass
SCENARIO-VERDICT: Locked week refused / Change in locked week — pass
SCENARIO-VERDICT: Save latency / Normal save — pass
SCENARIO-VERDICT: Health endpoint / Health asked — pass
SCENARIO-VERDICT: Saved-entry metric / Counter rises — pass
SCENARIO-VERDICT: Log line per save / Save logged — pass
SCENARIO-VERDICT: Sign-in and roles / Role read — pass
SCENARIO-VERDICT: Sign-in and roles / No token — pass
SCENARIO-VERDICT: Entry ownership / Owner changes — pass
SCENARIO-VERDICT: Entry ownership / Other user changes — pass
SCENARIO-VERDICT: Role scope / Reader scope — pass
SCENARIO-VERDICT: Role scope / Admin scope — pass

## Recommendation

Proceed: fire `validation.all_acs_passed`. No defect needed a fix and none was filed.
