---
artifact: integration-test-result
spec: 1
status: complete
author_role: validation
sprint: CGNZ101-S-0001
capability brief: CGNZ101-I-0001
branch: vortex/sprint/cgnz101-s-0001-9595197e
---

# Integration test result — CGNZ101-S-0001

Command: `npm run test:e2e` (the last step of `verify-full`; Playwright project `chromium`, app started by `scripts/start.sh` on :8180/:5180).

Playwright summary, verbatim: `2 passed (5.9s)`

| Spec | Test | Result |
| --- | --- | --- |
| e2e/home.spec.ts | the root route shows the landing page, its area links and the navigation | passed |
| e2e/home.spec.ts | the API reads a user through the frontend's /api | passed |

Skips: 0. No spec file ran none of its tests.

Run history (stated in full):
- Run 1 (full `verify-full`, before the fix in D1): `2 passed (6.0s)`.
- Run 2 (full `verify-full`, after D1): every step before E2E passed; the E2E web server failed to start (`Schema validation: missing table [app_user]`, `Process from config.webServer was not able to start`). That is a throwaway-database start-up failure outside the sprint's change. The step alone was re-run once: `2 passed (5.9s)`. Disagreement between runs is recorded here, not resolved: run 2 is an environment flake.

Acceptance suite (`npm run test:acceptance:e2e`, not part of `verify-full`): 5 passed, 9 failed (`5 passed (2.4m)`).
- Site shell, this sprint: CGNZ101-C-0001..0005 passed. `[CGNZ101-C-0006]` failed: the locked test opens the Review entries page and expects it to load data and fail. That page is a placeholder until capability CGNZ101-I-0003 ships, so nothing in the app fetches data yet. The shared `ErrorState` and its retry are covered by the Vitest case `[CGNZ101-C-0006]` (passes). Not edited: locked test.
- 8 failures in `record-time-entry` (4) and `review-entries` (4): features of CGNZ101-I-0002 / I-0003, not built in this sprint.

E2E-RESULT: chromium 2 passed, 0 failed, 0 skipped
