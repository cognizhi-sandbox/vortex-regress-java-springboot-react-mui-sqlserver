---
artifact: integration-test-result
spec: 1
status: complete
author_role: validation
sprint: CGNZ101-S-0002
capability brief: CGNZ101-I-0002
branch: vortex/sprint/cgnz101-s-0002-5aafbd48
upstream: [artifacts/CGNZ101-S-0002/SPRINT-PLAN.md]
downstream: [artifacts/CGNZ101-S-0002/sprint-summary.md]
---

# Integration test result — CGNZ101-S-0002

Command: `npm run test:e2e` (the last step of `verify-full`, the Playwright `chromium` project against the whole application on :5180/:8180).

Summary line: `3 passed (6.3s)`

| Spec | Result |
| --- | --- |
| e2e/home.spec.ts › the root route shows the landing page, its area links and the navigation | passed |
| e2e/record-time-entry.spec.ts › the record page opens inside the shell and asks for sign-in | passed |
| e2e/home.spec.ts › the API reads a user through the frontend's /api | passed |

Skipped: 0. No spec file ran none of its tests.

Locked acceptance suite for this capability (run directly):
- `npm run test:acceptance:e2e`: `5 failed`, `9 passed (1.2m)`. Record a time entry: C-0026, C-0027, C-0023, C-0024 passed. Failures: 4 Review entries specs (C-0008, C-0009, C-0020, C-0016) and site-shell `[CGNZ101-C-0006]`, all needing the Review entries page (CGNZ101-I-0003, not built). Not edited: locked tests.
- `npm run test:acceptance`: `12 failed`, `21 passed (32.5s)`; the 12 are all under `tests/acceptance/review-entries/api/`.

Limitations: proving tests need the built jar on :8080 and were not run; contract specs skipped (no stub URLs).

E2E-RESULT: chromium 3 passed, 0 failed, 0 skipped
