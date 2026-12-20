---
artifact: qa-test-report
spec: 1
status: complete
author_role: validation
sprint: CGNZ101-S-0003
capability brief: CGNZ101-I-0003
branch: vortex/sprint/cgnz101-s-0003-63ece869
upstream: [artifacts/CGNZ101-S-0003/SPRINT-PLAN.md]
downstream: [artifacts/CGNZ101-S-0003/sprint-summary.md]
---

# QA test report — CGNZ101-S-0003

## Executive Summary
Verdict: pass. `verify-full` exited 0 on the integrated sprint branch, and the acceptance suites (API 33, browser 14) all passed. Every scenario of the Review entries change was exercised by a passing locked test. No defects were found.

## E2E Test Status
`npm run test:e2e`: 4 passed; acceptance browser 14 passed; acceptance API 33 passed; 0 failed, 0 skipped. Details: `artifacts/CGNZ101-S-0003/integration-test-result.md`.

## Unit Test Results
Command: `verify-full` (check-versions, backend `./mvnw -B -q test`, frontend typecheck, lint, `npm test`, `format:check`, root `npm test`, `test:e2e`), exit 0.
- Frontend Vitest: `Test Files 23 passed (23)`, `Tests 138 passed (138)`.
- Root script tests: `Test Files 3 passed (3)`, `Tests 14 passed (14)`.
- Backend JUnit: the quiet Maven run exited 0 (no failures); it prints no count, so none is quoted.

## Code Review
No notable concerns observed. The backend logs a WARN for a deliberately failing Notification call in tests, which is expected.

## Coverage Summary
No coverage tool was run by me. Mutation testing is run by the platform and its result was not in my evidence.

## Design fidelity
Reference: `artifacts/CGNZ101-S-0003/design/MANIFEST.md` (CGNZ101-MCK-15 to MCK-24). I did not take my own measurement: `design-measure.mjs` is not in this repository, so no `qa/design/*.measure.json` exists. The only comparison is the implementation ticket's `CGNZ101-T-0012/design-check.md`, an input, not mine. It reports 5.8% pixel difference at MCK-15 and 13.8% at MCK-16 with listed reasons (sample data, shell parts decided by MCK-3/4, grid vs table cells). The comparison was not performed by Validation and is not a pass.
DESIGN-VERDICT: CGNZ101-MCK-15 not built — not measured by Validation (no measure script); T-0012's own check reports the page built
- RESIDUAL: none recorded by me

## Issues Found
None. See `integration-defects-resolution.md`.

## Regression guards
- CGNZ101-T-0012 / CGNZ101-C-0006 (a failed load renders the shared error frame and retry recovers): working. The acceptance browser run passed `site-shell.spec.ts` C-0006.
- CGNZ101-T-0012 / CGNZ101-C-0015 (a Reader's request to lock a week is refused): working. The acceptance API run passed `week-locks.spec.ts` C-0015.

## Recommendation
Proceed: fire `validation.all_acs_passed`. No defects, no skipped tests. Design comparison by Validation is outstanding and advisory only.

### Scenario verdicts
SCENARIO-VERDICT: Own entries table / Default order — pass
SCENARIO-VERDICT: Own entries table / User sorts — pass
SCENARIO-VERDICT: Everyone's entries for an Admin / Admin switches — pass
SCENARIO-VERDICT: Holiday marks on the chart / Holiday in range — pass
SCENARIO-VERDICT: User's country / Claim present — pass
SCENARIO-VERDICT: User's country / Claim missing — pass
SCENARIO-VERDICT: Chart without the Holidays service / Service down — pass
SCENARIO-VERDICT: Admin locks a week / Admin locks — pass
SCENARIO-VERDICT: Admin locks a week / Reader refused — pass
SCENARIO-VERDICT: A lock is final / No unlock — pass
SCENARIO-VERDICT: Daily totals from a database view / Chart totals — pass
SCENARIO-VERDICT: Week lock record / Lock recorded — pass
SCENARIO-VERDICT: Week lock record / Save into a locked week — pass
SCENARIO-VERDICT: Reader sees only own entries / Control hidden — pass
SCENARIO-VERDICT: Reader sees only own entries / Server refuses — pass
