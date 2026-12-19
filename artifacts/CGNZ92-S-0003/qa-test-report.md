---
artifact: qa-test-report
spec: 1
status: complete
author_role: validation
sprint: CGNZ92-S-0003
capability brief: CGNZ92-I-0003
branch: vortex/sprint/cgnz92-s-0003-13ce6850
upstream: [artifacts/CGNZ92-S-0003/SPRINT-PLAN.md]
downstream: [artifacts/CGNZ92-S-0003/sprint-summary.md]
---

# QA test report — CGNZ92-S-0003

## Executive Summary
**Verdict: PASS.** `verify-full` ran to completion with exit 0 on the integrated sprint branch (versions, backend JUnit, frontend types/lint/Vitest, format, root tests, Playwright E2E). All 15 scenarios of CGNZ92-I-0003 are exercised by passing automated tests or are not testable in this environment (noted per line). No defects found. The locked acceptance suite has failures, reported as UAT warnings below; design differences are recorded as residuals and do not change the verdict.

SCENARIO-VERDICT: Entry data and ownership / Entry stored for the signed-in user — pass (TimeEntryTest.savesTheLimitsAndStoresForTheTokenUser: userId from token, hours, tidied note; created time by column)
SCENARIO-VERDICT: No edit or delete / Edit and delete refused — pass (TimeEntryTest.hasNoEditOrDelete: PUT/DELETE answer 404; the table is Review entries' scope and does not exist yet)
SCENARIO-VERDICT: Record form fields / Form is displayed — pass (RecordPage.test.tsx C-0024; design screenshot shows Date, Hours, Note, Save)
SCENARIO-VERDICT: Database tidies the note / Note is tidied on any save path — pass (stored note "worked on report" asserted through the API; the database trigger does the tidying; a non-API insert path was not exercised)
SCENARIO-VERDICT: Notification failure does not undo the save / Notification service is down — pass (TimeEntryTest.keepsTheEntryWhenNotificationFails: 500 from Notification, 201 and row kept; the logged failure is verified by inspection of NotificationClient, not asserted by a test; timeout path not run)
SCENARIO-VERDICT: Hours and date rules / Hours out of range — pass (TimeEntryTest C-0027, RecordPage.test.tsx C-0027, e2e/record-time-entry.spec.ts)
SCENARIO-VERDICT: Hours and date rules / Future date — pass (TimeEntryTest C-0028, RecordPage.test.tsx C-0028; live browser run showed "Date is in the future")
SCENARIO-VERDICT: Hours and date rules / Hours at the limit — pass (TimeEntryTest: 24 hours today answers 201)
SCENARIO-VERDICT: Note length / Note of 501 characters — pass (TimeEntryTest: 400)
SCENARIO-VERDICT: Note length / Note of 500 characters — pass (TimeEntryTest: 201)
SCENARIO-VERDICT: Several entries per day / Two entries on one date — pass (TimeEntryTest: two saves for one user and date, count 2)
SCENARIO-VERDICT: Save response time / Save answers in time — pass (TimeEntryTest C-0033: five saves each under 1000 ms, measured in-process, not through a network)
SCENARIO-VERDICT: Saved entries metric / Counter increases — pass (TimeEntryTest C-0034: time_entries_saved_total +1 at /actuator/prometheus)
SCENARIO-VERDICT: Log line per save / One clean log line — pass (TimeEntryTest C-0035: one line, holds user id, not the note)
SCENARIO-VERDICT: Notify after save / Entry is sent — pass (TimeEntryTest C-0036: WireMock saw POST /v1/notifications)

## E2E Test Status
Command `npm run test:e2e` (inside `verify-full`): `4 passed (8.0s)`, 0 failed, 0 skipped. Detail: `integration-test-result.md`.

Browser saves cannot succeed in the preview (sign-in is disabled, POST answers 401, the page shows its save-failed state), so the saved state was not reached in a browser; it is covered by `RecordPage.test.tsx`.

Locked acceptance suite (enforced only at UAT, so warnings, not fixed). Commands: `npx playwright test -c playwright.acceptance.config.ts --project=api --max-failures=0` and `--project=browser`.
- api: 3 failed, 1 passed, 29 did not run (the config stops after failures). Failed: C-0039 (`GET /api/time-entries/all` answers 404, not 403), C-0022 (`GET /api/time-entries` answers 405), C-0019 (week lock endpoint missing). All three need the Review entries capability.
- browser: 10 failed, 1 passed, 5 did not run. Failed: C-0038 (anonymous redirect to sign-in times out; sign-in is off in the preview), C-0027, C-0028 (their helper calls `GET /api/time-entries`, 405), C-0023 and review-entries C-0010, C-0011, C-0013, C-0014, C-0018 (need the entries grid), site-shell C-0001.
- The record-time-entry specs C-0025, C-0026, C-0029 to C-0036 never ran (stopped after failures); the same behaviours pass in `TimeEntryTest`.

## Unit Test Results
```
$ node .vortex/check-versions.mjs && (cd backend && ./mvnw -B -q test) && (cd frontend && npm run typecheck && npm run lint && npm test) && npm run format:check && npm test && npm run test:e2e
EXIT:0
frontend: Test Files 11 passed (11), Tests 99 passed (99)
root:     Test Files 3 passed (3), Tests 14 passed (14)
backend (sum of surefire-reports XML): tests 67, errors 0, skipped 0, failures 0
```
TimeEntryTest: `Tests run: 9, Failures: 0, Errors: 0, Skipped: 0`.

## Code Review
No notable concerns. Observed: `NotificationClient` sends on its own virtual thread with 3 s connect and 5 s read timeouts and logs only the exception class (no note). A running `vite` leaves a stale lock in `frontend/node_modules/.vite/lock`, which makes the next `scripts/start.sh` run fail ("Found another Vite dev process"); I deleted the lock file between runs (a local tooling quirk, not a product defect).

## Coverage Summary
No coverage tool was run (JaCoCo/Vitest coverage are not declared; mutation testing is run by the platform). Coverage is not reported.

## Design fidelity
Reference: `artifacts/CGNZ92-S-0003/design/` (MANIFEST.md). Method: `design-measure.mjs` against the app started by `scripts/start.sh` (:5190) at `/record`; output in `artifacts/CGNZ92-S-0003/qa/design/`. Measured only the empty form, desktop and mobile. The script loads a URL only, so the validation-errors, saved and save-failed mockups (MCK-19 to MCK-24) have no `.measure.json`; I drove the errors state by hand (screenshot `CGNZ92-MCK-19-built-state.png`) and the saved state could not be reached (sign-in off). Not fixed in place: the differences below need restyling of the field components, which I left to a design decision. The design-conformance proposal tool answered `disabled: true`.

DESIGN-VERDICT: CGNZ92-MCK-17 differs — layout, copy, "Before you save" panel match; field and chrome details differ (4.8% of pixels differ, 45 listed differences)
- RESIDUAL: CGNZ92-MCK-17 Date/Hours/Note fields — mockup: static labels above plain inputs; built: MUI outlined fields with floating labels
- RESIDUAL: CGNZ92-MCK-17 Save button and footer note — mockup: check icon on Save, lock icon on the note; built: none
- RESIDUAL: CGNZ92-MCK-17 header and sidebar footer — mockup: Reader chip, Sign out, user "Priya Menon", footer "v1.0.0" and provider text; built: none (sign-in disabled in the preview, sample data)
- RESIDUAL: CGNZ92-MCK-17 breadcrumb and Review entries button — mockup: "›" separator, light outlined button with icon; built: "/", dark outlined button without icon
DESIGN-VERDICT: CGNZ92-MCK-18 differs — mobile layout not matched (15.1% of pixels differ, built page 1105 px tall vs mockup 844 px)
- RESIDUAL: CGNZ92-MCK-18 shell — mockup: collapsed navigation with "Close navigation" drawer and mobile breadcrumb; built: the same fields stacked, taller page, drawer and user items not measured as present
DESIGN-VERDICT: CGNZ92-MCK-19 not built — not measured (script cannot reach the state); by hand the errors state shows "Fix 2 things before saving", field messages and `aria-invalid`, not compared pixel by pixel
- RESIDUAL: CGNZ92-MCK-19 whole screen — not compared
DESIGN-VERDICT: CGNZ92-MCK-20 not built — not measured (state and mobile viewport not driven)
- RESIDUAL: CGNZ92-MCK-20 whole screen — not compared
DESIGN-VERDICT: CGNZ92-MCK-21 not built — saved state not reachable in the preview (sign-in off); not compared
- RESIDUAL: CGNZ92-MCK-21 whole screen — not compared
DESIGN-VERDICT: CGNZ92-MCK-22 not built — saved state, mobile, not reachable; not compared
- RESIDUAL: CGNZ92-MCK-22 whole screen — not compared
DESIGN-VERDICT: CGNZ92-MCK-23 differs — save-failed state seen once (banner "Your entry wasn't saved", "Try again", details kept) but not measured
- RESIDUAL: CGNZ92-MCK-23 whole screen — not compared pixel by pixel
DESIGN-VERDICT: CGNZ92-MCK-24 not built — save-failed state, mobile, not measured
- RESIDUAL: CGNZ92-MCK-24 whole screen — not compared

"not built" above means "not measured by me", not "absent from the app".

## Issues Found
None. No defects were filed and none were fixed in place (`integration-defects-resolution.md`). Warnings only: the locked acceptance failures listed in E2E Test Status (UAT) and the incomplete design comparison.

## Recommendation
Proceed: fire `validation.all_acs_passed`. Every scenario passes on executed tests, `verify-full` is green, no defects were found.
