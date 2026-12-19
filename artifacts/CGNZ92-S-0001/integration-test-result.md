---
artifact: integration-test-result
spec: 1
status: complete
author_role: validation
sprint: CGNZ92-S-0001
capability brief: CGNZ92-I-0001
branch: vortex/sprint/cgnz92-s-0001-516d22ff
downstream: [artifacts/CGNZ92-S-0001/qa-test-report.md]
---

# Integration test result — CGNZ92-S-0001

## Commands run
- `npm run test:e2e` (`playwright test`, one project: chromium; the app started by Playwright on :8180/:5180), as the last step of the full `verify-full` chain, which exited 0.
- Summary line: `3 passed (6.4s)`

## Results
| Spec | Result | Notes |
| --- | --- | --- |
| e2e/home.spec.ts › [CGNZ92-C-0001] root route shows the landing page with a link to every primary area | passed | 541ms |
| e2e/home.spec.ts › [CGNZ92-C-0003] global navigation links back to the landing page from every page | passed | 763ms |
| e2e/home.spec.ts › the API reads a user through the frontend's /api | passed | 429ms |

The first `verify-full` run stopped at `format:check` (DEFECT-1) so the E2E step did not run; the numbers above are from the rerun after the fix.

## Acceptance suite (warning only, enforced at release UAT)
`npm run test:acceptance:e2e` (full run): 11 failed, 5 did not run, 0 passed; `npx playwright test -c playwright.acceptance.config.ts --project=browser tests/acceptance/site-shell --workers=1` (this sprint's capability alone): `1 failed, 5 passed (31.7s)`. The failing site-shell case is CGNZ92-C-0006 (error frame with retry): the Review page is a placeholder that fetches nothing, so no page can reach the error frame. The full run's other failures are specs of capabilities not built yet (record, review, product-access), plus a stand-in port clash (`EADDRINUSE 127.0.0.1:9181`) when the specs run in parallel workers. Not fixed, per the UAT-only rule.

E2E-RESULT: chromium 3 passed, 0 failed, 0 skipped
