---
artifact: qa-test-report
spec: 1
status: complete
author_role: validation
sprint: CGNZ92-S-0001
capability brief: CGNZ92-I-0001
branch: vortex/sprint/cgnz92-s-0001-516d22ff
upstream: [artifacts/CGNZ92-S-0001/SPRINT-PLAN.md]
downstream: [artifacts/CGNZ92-S-0001/sprint-summary.md]
---

# QA test report — CGNZ92-S-0001

## Executive Summary
**Verdict: PASS.** The shell, landing page and shared frames of CGNZ92-I-0001 hold on the integrated sprint branch. The whole `verify-full` chain exited 0 on its second run; the first run stopped at `format:check` on one whitespace-only table row in `ARCHITECTURE.md` (DEFECT-1, fixed in place, [tdd:green] commit on this branch). All five scenarios have a verdict below; the error frame is verified by Vitest only, because no page renders it yet.

SCENARIO-VERDICT: Landing page / A user opens the root route — pass
SCENARIO-VERDICT: Global navigation / Navigation is present on every page — pass
SCENARIO-VERDICT: Shared page layout / A page renders inside the shell — pass
SCENARIO-VERDICT: Shared state frames / A page has nothing to show — pass
SCENARIO-VERDICT: Shared state frames / A page fails to load — pass (component level only: `frames.test.tsx` renders `ErrorFrame` with a retry that refetches; no page consumes it yet, so there is no end-to-end evidence)

## E2E Test Status
`npm run test:e2e`: `3 passed (6.4s)`, 0 failed, 0 skipped. Per-spec table in `artifacts/CGNZ92-S-0001/integration-test-result.md`.

Warnings (locked acceptance suite, enforced only at release UAT, not fixed): `npm run test:acceptance:e2e` ended `11 failed`, `5 did not run`. Site-shell alone, run with one worker: `1 failed, 5 passed`; the failure is CGNZ92-C-0006 (the Review page fetches no data, so it cannot show the error frame). The other failures are record-time-entry, review-entries and product-access specs for capabilities not built yet (C-0024, C-0027, C-0028, C-0023, C-0010, C-0011, C-0013, C-0014, C-0018, C-0038), and the parallel full run also hit `EADDRINUSE 127.0.0.1:9181` on the stand-in port, which took out C-0001 in that run (it passed when site-shell ran alone). SPEC-GAP: none.

## Unit Test Results
Command: `node .vortex/check-versions.mjs && (cd backend && ./mvnw -B -q test) && (cd frontend && npm run typecheck && npm run lint && npm test) && npm run format:check && npm test && npm run test:e2e`, exit 0.
- Backend (JUnit, from `backend/target/surefire-reports`): 46 run, 0 failures, 0 errors, 0 skipped. A logged `missing table [app_user]` stack trace comes from `KeptDatabaseTest`, which expects that refusal.
- Frontend Vitest: `Test Files  8 passed (8)`, `Tests  52 passed (52)`.
- Root Vitest: `Test Files  3 passed (3)`, `Tests  14 passed (14)`.
- Types, lint, format and version checks: exit 0 in the same chain.

## Code Review
No notable concerns observed. Incidental: the Vite dev-server lock (`frontend/node_modules/.vite/lock`) is left behind by a defunct Vite process after an E2E run and blocks the next webServer start in this container; I removed the untracked lock file. Environment matter, not a code defect.

## Coverage Summary
No coverage tool was run (none is declared among the project commands; mutation testing is run by the platform). No coverage figure is claimed.

## Design fidelity
Reference: `artifacts/CGNZ92-S-0001/design/MANIFEST.md`, mockups CGNZ92-MCK-1 to MCK-8. Method: `design-measure.mjs` against the app running with `scripts/start.sh` (sign-in off), output in `artifacts/CGNZ92-S-0001/qa/design/`. Nothing was changed in place for design. The design-conformance proposal is off for this project (`disabled: true`).

DESIGN-VERDICT: CGNZ92-MCK-1 match — 3.6% of pixels differ; only sample identity data.
- RESIDUAL: CGNZ92-MCK-1 header/footer identity — mockup: "Priya Menon", "Reader", "Sign out", "v1.0.0", "Welcome back, Priya"; built: "Welcome back" with no name and no sign-in line (sign-in is off in this preview).
DESIGN-VERDICT: CGNZ92-MCK-2 differs — 5.3%; the mockup shows the navigation drawer open, the built page shows it closed behind "Open navigation".
- RESIDUAL: CGNZ92-MCK-2 navigation drawer — mockup: open drawer with Workspace group and "Close navigation"; built: closed, toggle button 24px with 50% radius; page height 1172px vs 900px.
DESIGN-VERDICT: CGNZ92-MCK-3 differs — 2.4%; the current-page highlight is on "Record a time entry" in the built shell and on "Home" in the mockup.
- RESIDUAL: CGNZ92-MCK-3 navigation highlight — mockup: "Home" highlighted (weight 600) on /record; built: "Record a time entry" highlighted, which is the current page.
- RESIDUAL: CGNZ92-MCK-3 page content — mockup: "Loading…" frame; built: empty frame "Nothing to show yet" with a description line.
DESIGN-VERDICT: CGNZ92-MCK-4 differs — 3.5%; drawer closed in the built page, loading frame vs empty frame.
- RESIDUAL: CGNZ92-MCK-4 drawer and content — as MCK-2 and MCK-3; drawer items 256x48 at x=-268 in the mockup are off-canvas in the built page until opened.
DESIGN-VERDICT: CGNZ92-MCK-5 differs — 2.4%; copy differs.
- RESIDUAL: CGNZ92-MCK-5 empty-frame title — mockup: "No time entries yet"; built: "Nothing to show yet" (the locked acceptance case C-0005 matches on "nothing to show"). Description text sits 9px higher in the built page.
DESIGN-VERDICT: CGNZ92-MCK-6 differs — 3.9%; copy as MCK-5, drawer as MCK-2.
- RESIDUAL: CGNZ92-MCK-6 as MCK-5 and MCK-2.
DESIGN-VERDICT: CGNZ92-MCK-7 not built — no page renders the error frame, so the preview shows the empty frame at /review.
- RESIDUAL: CGNZ92-MCK-7 error frame — mockup: "We couldn't load your entries", Try again, Go to Home, request ID; built: not reachable (component exists, unit-tested only). The measurement file records /review, not an error state.
DESIGN-VERDICT: CGNZ92-MCK-8 not built — as MCK-7 at 390px.
- RESIDUAL: CGNZ92-MCK-8 error frame — as MCK-7; drawer as MCK-2.
States not reachable on the preview: error frame, loading frame, signed-in identity.

## Issues Found
- DEFECT-1 (minor): `ARCHITECTURE.md` failed `npm run format:check`. FIXED-IN-PLACE in one round. Entry in `artifacts/CGNZ92-S-0001/integration-defects-resolution.md`. No future-sprint DEFECT filed.

## Recommendation
Proceed: fire `validation.all_acs_passed`. Warnings for UAT: acceptance case CGNZ92-C-0006 (error frame reachable through a page) and the design residuals above.
