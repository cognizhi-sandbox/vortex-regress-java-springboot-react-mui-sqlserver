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
Reference: `artifacts/CGNZ101-S-0003/design/MANIFEST.md`, CGNZ101-MCK-15 to MCK-24. Method: I ran `design-measure.mjs` (the skill's script, adapted only to run inside a Playwright session signed in through the stand-in provider, and to skip SVG nodes) on the acceptance-profile build at `/review-entries`, with seeded sample rows, at 1440 and 390. Output is in `artifacts/CGNZ101-S-0003/qa/design/`. States reached: Reader, Admin with Everyone's entries on, lock confirm dialog open, Holidays stub failing, no entries. Not reached: the lock "confirmation" state after confirming.
One fix made in place: the lock dialog was 600px wide (MUI default); set to 480px as in MCK-19/20. Re-measured; the dialog box now matches. Frontend typecheck, lint and Vitest (138) pass after it.
DESIGN-VERDICT: CGNZ101-MCK-15 differs — layout, tokens and copy match; the rows, names, hours and holiday country are sample data
- RESIDUAL: CGNZ101-MCK-15 header user name and role pill — mockup: shown; built: not shown by the shell (shell decided by MCK-3/4)
- RESIDUAL: CGNZ101-MCK-15 hours cells — mockup: "4.00 h"; built: "4.00" with " h" drawn by CSS (locked test C-0008 reads a bare number)
- RESIDUAL: CGNZ101-MCK-15 pagination — mockup: 8 rows per page; built: 100 (locked test C-0009)
DESIGN-VERDICT: CGNZ101-MCK-16 differs — same as MCK-15 at 390; page height 959 vs 1111 from sample rows
- RESIDUAL: CGNZ101-MCK-16 mobile bar and drawer labels — mockup: Open navigation, Home, Entries; built: shell's own
DESIGN-VERDICT: CGNZ101-MCK-17 differs — Owner column, switch and chart match; data differs, built page taller (1394 vs 900)
- RESIDUAL: CGNZ101-MCK-17 page height — mockup: scrolls in a 100vh frame; built: whole page scrolls
DESIGN-VERDICT: CGNZ101-MCK-18 differs — as MCK-17 at 390
- RESIDUAL: CGNZ101-MCK-18 page height — mockup: 1373; built: 1971 (all rows listed)
DESIGN-VERDICT: CGNZ101-MCK-19 differs — dialog now 480px as in the mockup; the lock date and week differ because the seed date differs
- RESIDUAL: CGNZ101-MCK-19 confirmation state after Lock week — not reached
DESIGN-VERDICT: CGNZ101-MCK-20 differs — dialog layout matches; mockup buttons are full width
- RESIDUAL: CGNZ101-MCK-20 dialog buttons — mockup: full-width 318x48; built: 73x37 side by side
DESIGN-VERDICT: CGNZ101-MCK-21 differs — chart without holiday marks as in the mockup; sample data differs
- RESIDUAL: none beyond shell parts and sample data
DESIGN-VERDICT: CGNZ101-MCK-22 differs — as MCK-21 at 390
- RESIDUAL: none beyond shell parts and sample data
DESIGN-VERDICT: CGNZ101-MCK-23 match — 1.9% of pixels differ
- RESIDUAL: none
DESIGN-VERDICT: CGNZ101-MCK-24 differs — 9.0% of pixels differ; mobile shell parts
- RESIDUAL: CGNZ101-MCK-24 shell parts — mockup: mobile bar and drawer; built: shell's own
No design conformance call was made (`a2a_propose_design_conformance` not used).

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
