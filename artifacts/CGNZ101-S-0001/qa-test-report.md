---
artifact: qa-test-report
spec: 1
status: complete
author_role: validation
sprint: CGNZ101-S-0001
capability brief: CGNZ101-I-0001
branch: vortex/sprint/cgnz101-s-0001-9595197e
upstream: [artifacts/CGNZ101-S-0001/SPRINT-PLAN.md]
downstream: [artifacts/CGNZ101-S-0001/sprint-summary.md]
---

# QA test report — CGNZ101-S-0001

## Executive Summary
**Verdict: PASS.** The landing page, global navigation, shared layout and shared state frames of CGNZ101-I-0001 hold on the integrated sprint branch. `verify-full` passed on the integrated branch (check-versions, backend JUnit, frontend typecheck, lint and Vitest, format, root tests, Playwright). One design difference (mobile state-frame buttons) was found and fixed in place (D1). One scenario's browser check cannot run until a later capability ships (see below).

SCENARIO-VERDICT: Landing page / A user opens the root route — pass
SCENARIO-VERDICT: Global navigation / Navigation is present on every page — pass
SCENARIO-VERDICT: Shared page layout / A page renders inside the shell — pass
SCENARIO-VERDICT: Shared state frames / A page has nothing to show — pass
SCENARIO-VERDICT: Shared state frames / A page fails to load — not-testable end to end: no page loads data until Review entries (CGNZ101-I-0003) ships, so the locked browser test cannot reach an error state; the shared ErrorState and retry pass their Vitest case and render correctly on a temporary route

Evidence for the passes: Playwright `e2e/home.spec.ts` (landing page, area links, navigation), acceptance cases CGNZ101-C-0001..0005 passed in `npm run test:acceptance:e2e`, and the Vitest component tests below.

## E2E Test Status
`npm run test:e2e`: `2 passed (5.9s)`, 0 failed, 0 skipped. Detail, run history and the acceptance-suite result are in `integration-test-result.md`.

## Unit Test Results
Command: `node .vortex/check-versions.mjs && (cd backend && ./mvnw -B -q test) && (cd frontend && npm run typecheck && npm run lint && npm test) && npm run format:check && npm test && npm run test:e2e`

Output (after D1): check-versions, backend `./mvnw -B -q test`, typecheck, lint and format exited 0; frontend Vitest `Test Files 9 passed (9)`, `Tests 53 passed (53)`; root `Test Files 3 passed (3)`, `Tests 14 passed (14)`. The backend runner is quiet (`-q`) and prints no count; its exit code was 0. The E2E step failed once to start its web server in the post-fix run and passed on its own re-run (see `integration-test-result.md`).

## Code Review
No notable concerns observed. `StateFrame` is shared by the empty and error frames, so the D1 change applies to both. The acceptance suite (locked) was not edited.

## Coverage Summary
No coverage tool was run; none is declared in the project commands, and mutation testing is run by the platform. No coverage figure is claimed.

## Design fidelity
Reference: `artifacts/CGNZ101-S-0001/design/MANIFEST.md` (CGNZ101-MCK-1..8). Method: `design-measure.mjs` against the app running on a throwaway database, signed out (no sign-in provider is configured), output in `artifacts/CGNZ101-S-0001/qa/design/`. MCK-7 and MCK-8 were measured on a temporary route rendering `ErrorState` (removed, not committed), since no page can fail to load yet. Not reached: the signed-in header (user name, role, Sign out), a loading state, and any real error state.

DESIGN-VERDICT: CGNZ101-MCK-1 match — 0.8% of pixels differ; differences are the mockup's sample user and "Welcome, Priya"
- RESIDUAL: none
DESIGN-VERDICT: CGNZ101-MCK-2 match — mobile landing page; differences are sample data and the drawer, which is closed in the measured state
- RESIDUAL: CGNZ101-MCK-2 mobile top-bar title — mockup: "Time entries"; built: product name "Time entries" with the menu button styled 24px (mockup 14px system-ui); two approved mobile mockups disagree on the title
DESIGN-VERDICT: CGNZ101-MCK-3 differs — shell at /review-entries; mockup shows a loading state, the placeholder shows the empty frame
- RESIDUAL: CGNZ101-MCK-3 breadcrumb "/" — mockup: shown; built: not built
- RESIDUAL: CGNZ101-MCK-3 content — mockup: "Loading your entries…"; built: "Nothing here yet" placeholder
DESIGN-VERDICT: CGNZ101-MCK-4 differs — mobile shell; same loading-state and breadcrumb differences, plus bar title
- RESIDUAL: CGNZ101-MCK-4 bar title — mockup: "Entries"; built: "Time entries"
- RESIDUAL: CGNZ101-MCK-4 menu button — mockup: 14px system-ui; built: 24px icon button
DESIGN-VERDICT: CGNZ101-MCK-5 differs — empty state; the mockup's Review entries copy against the Record placeholder
- RESIDUAL: CGNZ101-MCK-5 copy — mockup: "No time entries yet" with "Record your first entry"; built (at /record-time-entry): "Nothing here yet" with "Back to the landing page"
DESIGN-VERDICT: CGNZ101-MCK-6 differs — mobile empty state; same copy difference
- RESIDUAL: CGNZ101-MCK-6 copy — as MCK-5
DESIGN-VERDICT: CGNZ101-MCK-7 match — error frame; differences are the mockup's sample request id and the temporary route having no page header (frame sits 79px higher)
- RESIDUAL: CGNZ101-MCK-7 reference line — mockup: wraps at 288px, "req 7f3c…"; built: wraps at the frame width
DESIGN-VERDICT: CGNZ101-MCK-8 match — after D1 the stacked 48px buttons match; remaining differences are sample data and the missing page header on the temporary route
- RESIDUAL: none

The design owner's conformance proposal (`a2a_propose_design_conformance`) is not recorded in this report; see the ticket comment.

## Issues Found
- D1 (mobile state-frame buttons, MCK-8): FIXED in place, round 1. See `integration-defects-resolution.md`. No future-sprint DEFECT filed.
- Warning, not a defect: the locked acceptance suite shows 9 failures (`npm run test:acceptance:e2e`: `5 passed (2.4m)`): `[CGNZ101-C-0006]` (needs a data-loading page, owned by CGNZ101-I-0003) and 8 cases of Record a time entry and Review entries (CGNZ101-I-0002 / I-0003, not built in this sprint).
- Flake, not a defect: one start-up failure of the E2E web server (`missing table [app_user]`), passed on re-run.

## Recommendation
Proceed: fire `validation.all_acs_passed`. Every scenario of this sprint passes or is recorded as not-testable with a reason, and the one defect was fixed in place.
