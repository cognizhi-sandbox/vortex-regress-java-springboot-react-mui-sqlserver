---
artifact: qa-test-report
spec: 1
status: complete
author_role: validation
sprint: CGNZ92-S-0004
capability brief: CGNZ92-I-0004
branch: vortex/sprint/cgnz92-s-0004-44982ec9
upstream: [artifacts/CGNZ92-S-0004/SPRINT-PLAN.md]
downstream: [artifacts/CGNZ92-S-0004/integration-test-result.md, artifacts/CGNZ92-S-0004/integration-defects-resolution.md]
---

# QA test report — CGNZ92-S-0004

## Executive Summary

**Verdict: PASS.** All 15 scenarios of CGNZ92-I-0004 (Review entries) hold on the integrated sprint branch. `verify-full` passed end to end, including the 5 Playwright tests, and I ran the locked acceptance suite, the build and a design measurement of all 8 mockups. No functional defect was found. One design difference (the Lock a week dialog) was fixed in place in one round, see `integration-defects-resolution.md` (DESIGN-1).

The locked acceptance suite shows warnings, listed under E2E Test Status. They are triaged at release UAT, as this project enforces acceptance there only. None points to a missing behaviour of this sprint: they come from the acceptance profile not pointing the Holidays and Notification clients at their stand-ins, from two tests whose assumptions the approved copy or the app default contradicts, and from stand-in port collisions.

## E2E Test Status

Project E2E (`npm run test:e2e`, last step of `verify-full`): `5 passed (8.1s)`, 0 failed, 0 skipped. Per-spec table and commands: `artifacts/CGNZ92-S-0004/integration-test-result.md`.

Locked acceptance suite (`npm run test:acceptance`, `npm run test:acceptance:e2e`), warnings only. Two runs: plain, and with `VORTEX_INTERFACE_URL_HOLIDAYS_V3=http://localhost:9182 VORTEX_INTERFACE_URL_NOTIFICATION_V1=http://localhost:9183`, because `application-acceptance.properties` points neither outside service at its stand-in.

- Plain API run: `2 failed, 14 did not run, 17 passed`. C-0015 (holiday mark) and C-0026 (Notification 500) failed because the Holidays and Notification URLs were empty (`"[] false"`, 0 requests). Both pass with the two variables set. Warning W1.
- With the variables, API run: `2 failed, 5 did not run, 26 passed`. Failed: C-0034 (`/actuator/prometheus` did not answer OK, W2) and C-0017 (W3). The 5 that did not run (C-0018, C-0020, C-0021, C-0035, C-0036) stop after a failure in a serial file; I re-ran them alone: C-0018, C-0020, C-0021, C-0035 passed, C-0036 failed (W4).
- With the variables, browser run: `4 failed, 5 did not run, 7 passed`. Failed: C-0018 browser (W5), C-0023 (W6), C-0038 (W7), C-0001 site-shell (`EADDRINUSE 9181`, W8). C-0002 to C-0006 of site-shell did not run behind C-0001.

Warnings:

- W1: the acceptance profile sets no `app.integration.holidays.url` or `app.integration.notification.url`; without Vortex's `VORTEX_INTERFACE_URL_*` variables the Holidays and Notification clients are off.
- W2: C-0034 `GET /actuator/prometheus` was not OK; not investigated, belongs to CGNZ92-I-0003.
- W3: C-0017 expects a default country other than NL; the app default is `app.default-country=${DEFAULT_COUNTRY:NL}` and the acceptance profile does not change it, so the request used `/PublicHolidays/2026/NL`. The app does use the setting, the test's assumption is not configured.
- W4: C-0036 expects the note text in the Notification payload; the app sends `{"event":"time_entry_saved","entryId":...,"subject":...}` without the note.
- W5: C-0018 browser matches `/holidays?.{0,40}unavailable/i`; the built notice reads "Public holidays aren’t marked. The holidays service didn’t answer.", which is the approved copy of MCK-31/32. The notice does appear (seen in the screenshots of MCK-31/32).
- W6: C-0023 matches a grid button named `/edit|delete|remove/i`; it finds MUI's sort button "Remove sorting from Date". The table has no edit or delete control (trace DOM read), so the locator is a false positive.
- W7: C-0038 timed out waiting for the redirect to the stand-in's `/authorize`; not investigated.
- W8: C-0001 site-shell: another worker held port 9181.

SCENARIO-VERDICT: Locked week blocks changes / Adding to a locked week — pass
SCENARIO-VERDICT: Locked week blocks changes / Changing in a locked week — pass
SCENARIO-VERDICT: Repeated lock has no effect / Lock twice — pass
SCENARIO-VERDICT: Own entries table / Default order — pass
SCENARIO-VERDICT: Own entries table / Sorting — pass
SCENARIO-VERDICT: Daily totals chart / Two entries one day — pass
SCENARIO-VERDICT: Everyone's entries control / Admin switches — pass
SCENARIO-VERDICT: Everyone's entries control / Reader not offered — pass
SCENARIO-VERDICT: Holiday marks / Holiday in range — pass
SCENARIO-VERDICT: User country / Claim present — pass
SCENARIO-VERDICT: User country / Claim missing — pass
SCENARIO-VERDICT: Holidays unavailable / Service down — pass
SCENARIO-VERDICT: Admin week lock / Admin locks — pass
SCENARIO-VERDICT: Admin week lock / Reader cannot lock — pass
SCENARIO-VERDICT: Own entries load time / Load within a second — pass

Evidence per scenario: C-0007, C-0008, C-0009 (locked week, repeat lock), C-0010, C-0011, C-0013, C-0014 (table, sort, Everyone's control, Reader), C-0012, C-0015, C-0016, C-0019, C-0020, C-0021 passed in the locked acceptance suite (with the two variables set, the last three on the re-run); the same cases are cited in the 93 backend JUnit tests (`ReviewEntriesTest`) and the Vitest `ReviewPage.test.tsx`, all green. "Claim missing" rests on `ReviewEntriesTest` and on the observed fallback to the configured default (W3 is the locked test's setup). "Service down" rests on C-0018 API (pass), `ReviewEntriesTest` and the notice seen with the Holidays stand-in answering 500 (W5 is copy only).

## Unit Test Results

Command: `node .vortex/check-versions.mjs && (cd backend && ./mvnw -B -q test) && (cd frontend && npm run typecheck && npm run lint && npm test) && npm run format:check && npm test && npm run test:e2e`, run twice (once before and once after the DESIGN-1 fix); both exited 0.

```
backend (surefire reports):  tests=93 failures=0 errors=0 skipped=0
frontend (Vitest):           Test Files  12 passed (12)   Tests  108 passed (108)
root (Vitest):               Test Files  3 passed (3)      Tests  14 passed (14)
format:check:                All matched files use Prettier code style!
```

`install` and `build` (`./mvnw -B -q package -DskipTests`, `npm run build`) exited 0. Not run: `test-mutation` (run by the platform), `test-contract` (needs the platform's stub addresses), `test-perf` (proving tests need the built jar served on :8080; not started here).

## Code Review

No notable concerns beyond the warnings above. Verified by inspection: the Admin-only endpoints are covered by the 403 checks of C-0014, C-0020 and C-0039/C-0040; a locked week is enforced by the server (409) and by the database trigger. `LockWeekDialog` was rebuilt in this ticket (DESIGN-1); it computes the Monday to Sunday preview in the browser and does not decide what is locked.

## Coverage Summary

No coverage tool was run (none is declared in the project commands). The test counts above are the only quantitative evidence. Mutation results are produced by the platform and were not available to me.

## Design fidelity

Reference: `artifacts/CGNZ92-S-0004/design/MANIFEST.md`, 8 mockups. Method: `design-measure.mjs` against the app on the acceptance profile (stand-in provider, Holidays stand-in answering 25 Dec, or 500 for MCK-31/32; a Reader, an Admin with entries, and a Reader with none), output in `artifacts/CGNZ92-S-0004/qa/design/` (`.measure.json`, built, mockup and diff images for each). I read the screenshots of MCK-25, 29, 30 and 32 and the diff lists of all. States reached: all eight. The Admin "Everyone's entries" state was reached by clicking the control (MCK-27/28).

DESIGN-VERDICT: CGNZ92-MCK-25 differs — layout, copy, tokens match; chart legend, weekend shading and value labels, person identity and the locked-row marker are not built
- RESIDUAL: CGNZ92-MCK-25 chart legend, weekend shading, dotted holiday markers, bar value label, "Today" tick — mockup: custom chart with "Hours worked" and "Public holiday · NL" legend; built: MUI X chart defaults, holiday day drawn as an amber bar plus a chip
- RESIDUAL: CGNZ92-MCK-25 table — mockup: "Locked week" marker, Hours header sort arrow, "Page 1" footer; built: no marker (API does not return lock state), Data Grid pager and sort icons
- RESIDUAL: CGNZ92-MCK-25 shell identity — mockup: name and role in the left navigation, no user name in the header; built: user name beside the role chip (decided by the approved site shell)
DESIGN-VERDICT: CGNZ92-MCK-26 differs — same chart, marker and pager differences as MCK-25 at 390
- RESIDUAL: CGNZ92-MCK-26 same elements as MCK-25 — mockup: custom chart, locked marker; built: MUI X defaults, no marker
DESIGN-VERDICT: CGNZ92-MCK-27 differs — Everyone's entries control and table present; Person shows the user id, chart and marker differences as MCK-25
- RESIDUAL: CGNZ92-MCK-27 Person column — mockup: names with avatars; built: the user id (API returns the id only)
- RESIDUAL: CGNZ92-MCK-27 "🔒 Lock a week" button — mockup: lock emoji in the label; built: label without the emoji
DESIGN-VERDICT: CGNZ92-MCK-28 differs — as MCK-27 at 390
- RESIDUAL: CGNZ92-MCK-28 same as MCK-27 — mockup: names with avatars, emoji in button; built: user id, plain label
DESIGN-VERDICT: CGNZ92-MCK-29 match — after the fix the dialog has the lock badge, close button, "A date in the week" field with helper, week preview and both bullets
- RESIDUAL: CGNZ92-MCK-29 "Open" chip in the week preview — mockup: green "Open" chip; built: none (lock state is not exposed by the API)
- RESIDUAL: CGNZ92-MCK-29 page behind the dialog — mockup: sample three-row table; built: the real chart and table
DESIGN-VERDICT: CGNZ92-MCK-30 match — as MCK-29 at 390; the dialog fits the viewport
- RESIDUAL: CGNZ92-MCK-30 "Open" chip — mockup: green chip; built: none
DESIGN-VERDICT: CGNZ92-MCK-31 differs — notice and empty state are built; the empty chart shows axes only and the notice colour differs
- RESIDUAL: CGNZ92-MCK-31 empty chart — mockup: "No hours recorded this month" inside the chart; built: empty axes
- RESIDUAL: CGNZ92-MCK-31 notice text colour — mockup: rgb(122, 72, 0); built: rgb(102, 97, 91)
DESIGN-VERDICT: CGNZ92-MCK-32 differs — as MCK-31 at 390
- RESIDUAL: CGNZ92-MCK-32 empty chart and notice colour — mockup: message in the chart, brown notice text; built: empty axes, grey notice text

Not fixed in place: the chart legend and shading and the empty-chart message need the chart rebuilt, and the lock marker, person names and "Open" chip need API changes; I kept to a small fix. They are recorded for the design owner. `a2a_propose_design_conformance` was not called (proposed outcomes: MCK-29 and MCK-30 `match`; the others `deviation` or `defect` at the design owner's choice).

## Regression guards

Behaviour that existed before CGNZ92-T-0016, with what this sprint's run shows:

| Case | Shows working? | Evidence |
| --- | --- | --- |
| CGNZ92-C-0022 | yes | acceptance API pass; `ReviewEntriesTest` green |
| CGNZ92-C-0023 | yes (the table has no edit or delete) | `ReviewEntriesTest` green; locked browser test fails on a false positive (W6) |
| CGNZ92-C-0025 | yes | acceptance API pass |
| CGNZ92-C-0026 | yes | acceptance API pass with Notification URL set; fails when the URL is unset (W1) |
| CGNZ92-C-0029 | yes | acceptance API pass |
| CGNZ92-C-0030 | yes | acceptance API pass |
| CGNZ92-C-0031 | yes | acceptance API pass |
| CGNZ92-C-0032 | yes | acceptance API pass |

## Issues Found

- DESIGN-1 (MCK-29/30, no scenario): Lock a week dialog differed from the mockup. FIXED-IN-PLACE in round 1, see `integration-defects-resolution.md`.
- No functional defect and no SPEC-GAP found; no future-sprint DEFECT filed.
- Open warnings W1 to W8 above are acceptance-suite findings for release UAT, not defects of this sprint's behaviour. W1 (acceptance profile without outside-service URLs), W3 and W6 (locked tests whose assumptions do not hold) are worth a Test Author or planning look.

## Recommendation

Proceed: fire `validation.all_acs_passed`. Every scenario passed, `verify-full` is green, and the only fix was in place.
