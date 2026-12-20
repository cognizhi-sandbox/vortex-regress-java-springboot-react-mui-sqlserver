---
artifact: integration-test-result
spec: 1
status: complete
author_role: validation
sprint: CGNZ101-S-0003
capability brief: CGNZ101-I-0003
branch: vortex/sprint/cgnz101-s-0003-63ece869
downstream: [artifacts/CGNZ101-S-0003/qa-test-report.md]
---

# Integration test result — CGNZ101-S-0003

## Commands run
- `npm run test:e2e` (last step of `verify-full`, whole gate exit 0): `4 passed (8.7s)`
- `npm run test:acceptance` (api project): `33 passed (55.6s)`
- `npm run test:acceptance:e2e` (browser project): `14 passed (32.8s)`

## Results
| Spec | Result | Notes |
| --- | --- | --- |
| e2e/home.spec.ts (2 tests) | pass | |
| e2e/review-entries.spec.ts (1) | pass | page opens in shell, asks for sign-in |
| e2e/record-time-entry.spec.ts (1) | pass | |
| acceptance api: record-time-entry (23) | pass | C-0022..C-0044 |
| acceptance api: review-entries entries/holidays/week-locks (10) | pass | C-0007,10-19,21 |
| acceptance browser: record-time-entry (4) | pass | |
| acceptance browser: review-entries (4) | pass | C-0008, 0009, 0016, 0020 |
| acceptance browser: site-shell (6) | pass | C-0001..C-0006 |

No test skipped; no spec file ran zero tests.

E2E-RESULT: chromium 51 passed, 0 failed, 0 skipped
