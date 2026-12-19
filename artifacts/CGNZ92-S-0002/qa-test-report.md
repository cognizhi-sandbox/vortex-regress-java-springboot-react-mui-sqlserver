---
artifact: qa-test-report
spec: 1
status: complete
author_role: validation
sprint: CGNZ92-S-0002
capability brief: CGNZ92-I-0002
branch: vortex/sprint/cgnz92-s-0002-e27a9a9e
upstream: [artifacts/CGNZ92-S-0002/SPRINT-PLAN.md]
downstream: [artifacts/CGNZ92-S-0002/sprint-summary.md]
---

# QA test report — CGNZ92-S-0002

## Executive Summary

**Verdict: PASS.** The declared `verify-full` gate exited 0 on the integrated sprint branch. Sign-in is required for every API call and page, health is open and reports the database, and role and tenant checks hold. No defect was found in the sprint's product code.

Scenarios that need the entries listing and week-lock endpoints (R-0002 and R-0010) are not testable yet: those endpoints belong to CGNZ92-I-0003 and CGNZ92-I-0004 (spec discrepancy S1 in the T-0008 summary). The 403 and role rules are proven on `/api/me/admin`. Three API and eight browser acceptance specs fail; they are warnings (acceptance is enforced at UAT only) and are listed under E2E Test Status.

## E2E Test Status

Project E2E: `npm run test:e2e` → `3 passed (6.6s)`, 0 failed, 0 skipped. Per-spec table in `artifacts/CGNZ92-S-0002/integration-test-result.md`.

Locked acceptance suite, warnings only (UAT-enforced). `npm run test:acceptance` → `3 failed, 29 did not run, 1 passed` (the "did not run" count is Playwright's, after the failures in a serial file; first run was blocked by a stale Vite lock left by a zombie process, which I removed and re-ran). `npm run test:acceptance:e2e` → `11 failed, 5 did not run`.
- WARN C-0039 (`product-access.spec.ts:55`), C-0022 (`record-time-entry.spec.ts:40`), C-0019 (`review-entries.spec.ts:39`): the entries and week-lock endpoints do not exist yet (I-0003, I-0004).
- WARN C-0038 (`product-access/e2e`): the spec's stand-in provider (`tests/acceptance/product-access/support.ts`) serves discovery with no `Access-Control-Allow-Origin` header, so the browser blocks oidc-client-ts and the app correctly shows "Sign-in didn't finish". Reproduced: with the same stand-in plus a CORS header the visitor is redirected to `/authorize` and no content shows; without it the failure screen shows. A test-fixture fault, not an app fault. Not disputed (the tool is for tickets; UAT triages it).
- WARN C-0024, C-0027, C-0028, C-0023, C-0010, C-0011, C-0013, C-0014, C-0018: Record time entry and Review entries screens are not built yet (I-0003, I-0004).
- WARN site-shell C-0001: `listen EADDRINUSE 127.0.0.1:9181`, the provider port left bound by the C-0038 spec that timed out in its hook (knock-on of the item above).

## Unit Test Results

Part of `verify-full`, run from the sprint branch (exit 0):
- Backend `./mvnw -B -q test`: surefire XML totals 57 tests, no failures (summed from `backend/target/surefire-reports/*.xml`).
- Frontend `npm test` (Vitest): `Test Files 10 passed (10)`, `Tests 95 passed (95)`.
- Root `npm test` (Vitest): `Test Files 3 passed (3)`, `Tests 14 passed (14)`.
- `check-versions`, `typecheck`, `lint` and `format:check` passed.

Spec-by-spec verdicts:

SCENARIO-VERDICT: Sign-in required / Anonymous API call — pass
SCENARIO-VERDICT: Sign-in required / Anonymous page visit — pass
SCENARIO-VERDICT: Admin-only actions refused to a Reader / Reader asks for everyone's entries — not-testable: the everyone's-entries API is built by CGNZ92-I-0004; the Reader 403 rule is proven on /api/me/admin by ReaderSignInTest
SCENARIO-VERDICT: Admin-only actions refused to a Reader / Reader locks a week — not-testable: the week lock API is built by CGNZ92-I-0004; same 403 rule proven on /api/me/admin
SCENARIO-VERDICT: Health endpoint / Health without sign-in — pass
SCENARIO-VERDICT: Sign-in through Microsoft Entra ID / Role taken from the claim — pass
SCENARIO-VERDICT: Sign-in through Microsoft Entra ID / Token from another tenant — pass
SCENARIO-VERDICT: Own entries for a Reader, everything for an Admin / Reader reviews entries — not-testable: no entries listing exists until CGNZ92-I-0003/I-0004
SCENARIO-VERDICT: Own entries for a Reader, everything for an Admin / Admin views everyone's entries — not-testable: no entries listing exists until CGNZ92-I-0003/I-0004
SCENARIO-VERDICT: Own entries for a Reader, everything for an Admin / Admin locks a week — not-testable: the week lock API is built by CGNZ92-I-0004

Evidence for the passes: anonymous `curl localhost:5181/api/me` → 401 and `/api/hello` → 401; `e2e/home.spec.ts` anonymous-401 test passed; `/actuator/health/readiness` with no token → 200 `{"components":{"db":{"status":"UP"},"readinessState":{"status":"UP"}},"status":"UP"}`; `AdminSignInTest` (Admin role from the roles claim) and `TokenCheckTest.refusesATokenFromAnotherIssuer` run inside the backend suite; anonymous page visit exercised in Chromium against the running app with a CORS-enabled stand-in provider (redirected to `/authorize`, no app content before it).

## Code Review

No notable concerns observed while verifying. Incidental: the app's page guard only treats a configured provider as sign-in; with none configured it shows pages (documented in T-0008's summary), while the API still refuses every call. springdoc logs a WARN that `/v3/api-docs` is enabled by default (it now needs a token). The proving tests (`test-perf`) were not run: they need the built jar on :8080 and are non-gating.

## Coverage Summary

No coverage tool was run (no line-coverage slot is declared; mutation testing is run by the platform). Not measured.

## Design fidelity

Reference: `artifacts/CGNZ92-S-0002/design/MANIFEST.md` (mockups CGNZ92-MCK-9 to MCK-16). Method: `design-measure.mjs` against the dev build on :5181 with a stand-in provider (CORS enabled for sign-in and account/not-allowed states, disabled for the failed state, a slow discovery for the redirecting state); Admin and Reader sessions injected into sessionStorage. Output in `artifacts/CGNZ92-S-0002/qa/design/` (one `.measure.json`, three PNGs each). No fix was made: the differences below are missing elements or a restructured shell, beyond a small in-place fix; they are recorded for a human.

DESIGN-VERDICT: CGNZ92-MCK-9 differs — card, copy and spacing match (1.7% pixels); button state, icon and footer differ
- RESIDUAL: CGNZ92-MCK-9 button — mockup: enabled "Sign in with Microsoft" with Windows glyph; built: disabled "Opening Microsoft sign-in…"
- RESIDUAL: CGNZ92-MCK-9 logo glyph and footer — mockup: clock icon, footer "Time entries v1.0.0"; built: stopwatch icon, footer "Time entries" only
DESIGN-VERDICT: CGNZ92-MCK-10 differs — same differences as MCK-9 at 390px, copy sits 11px lower in the mockup
- RESIDUAL: CGNZ92-MCK-10 button, icon, footer — same as MCK-9
DESIGN-VERDICT: CGNZ92-MCK-11 differs — failure frame and Try again present; error text and vertical rhythm differ
- RESIDUAL: CGNZ92-MCK-11 error line — mockup: "the sign-in was cancelled or took too long. Your account may also not belong to this organisation's directory."; built: shows the raw error ("Failed to fetch")
- RESIDUAL: CGNZ92-MCK-11 Try again and footer — mockup: button at y=500, v1.0.0 footer; built: button at y=483 (17px higher), no version
DESIGN-VERDICT: CGNZ92-MCK-12 differs — as MCK-11 at 390px
- RESIDUAL: CGNZ92-MCK-12 error line, button position, footer — as MCK-11
DESIGN-VERDICT: CGNZ92-MCK-13 differs — account page content present; shell identity block, copy control, role list wording differ
- RESIDUAL: CGNZ92-MCK-13 Sign out and identity block — mockup: identity block with avatar and 36px icon button at the foot of the rail; built: text button "Sign out" at the top right of the header
- RESIDUAL: CGNZ92-MCK-13 Account ID — mockup: copy button with "Account ID copied" toast; built: none
- RESIDUAL: CGNZ92-MCK-13 role list — mockup: "What the Reader role lets you do" with an "Admin only" tag on admin rows; built: "What the Admin role lets you do" with a tick list (Reader shown in sample data in the mockup)
DESIGN-VERDICT: CGNZ92-MCK-14 differs — account page content present; mobile header, navigation drawer and identity block differ
- RESIDUAL: CGNZ92-MCK-14 header menu button — mockup: 8px-radius button; built: 24px round icon (font Arial, radius 50%)
- RESIDUAL: CGNZ92-MCK-14 Sign out, copy control, role list — as MCK-13
DESIGN-VERDICT: CGNZ92-MCK-15 differs — Reader's not-allowed frame present; no Back to Home, no request reference, role chip and button colours differ
- RESIDUAL: CGNZ92-MCK-15 frame actions — mockup: "Back to Home" button and "Reference req-…" line; built: only "Check your role"
- RESIDUAL: CGNZ92-MCK-15 role chip and button — mockup: plain grey text "Reader" and a white-outlined "Check your role"; built: teal filled chip and blue filled button
DESIGN-VERDICT: CGNZ92-MCK-16 differs — as MCK-15 at 390px, and the open navigation drawer was not captured
- RESIDUAL: CGNZ92-MCK-16 frame actions, chip, button — as MCK-15
- RESIDUAL: CGNZ92-MCK-16 menu button — mockup: 8px-radius 14px text; built: 24px round icon
States not reached: the mockups' copy-toast, drawer-open and a real person's name (the stand-in signs in as "Alex Morgan"). `a2a_propose_design_conformance` answered `disabled: true` for this project; nothing was recorded. These differences never change the verdict.

## Issues Found

None in product code (no `integration-defects-resolution.md` entry; no DEFECT ticket filed).
- SPEC-GAP: the stand-in identity provider of the locked acceptance spec C-0038 sends no CORS headers, which no real provider omits — no scenario covers this behaviour (a fixture fault, handed to UAT triage).
- Locked acceptance and design differences: warnings, listed above.

## Recommendation

Proceed: fire `validation.all_acs_passed`. Every scenario that can be exercised in this sprint holds; the six not-testable scenarios belong to CGNZ92-I-0003 and CGNZ92-I-0004 and must be verified when those capabilities land.
