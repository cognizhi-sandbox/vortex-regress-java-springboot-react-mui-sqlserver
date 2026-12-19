---
artifact: integration-test-result
spec: 1
status: complete
author_role: validation
sprint: CGNZ92-S-0003
---

# Integration test result — CGNZ92-S-0003

Command (last step of `verify-full`, which passed end to end, exit 0): `npm run test:e2e`
(Playwright, project chromium, whole application started by `scripts/start.sh` on :8180/:5180).

Playwright summary: `4 passed (8.0s)`

| Spec | Test | Result |
| --- | --- | --- |
| e2e/home.spec.ts | [CGNZ92-C-0001] root route shows landing page with links | pass |
| e2e/home.spec.ts | [CGNZ92-C-0003] global navigation links back to landing page | pass |
| e2e/home.spec.ts | API answers 401 problem details to an anonymous call | pass |
| e2e/record-time-entry.spec.ts | record page shows the form and rejects 25 hours in the browser | pass |

No spec file was skipped or wholly unrun.

The browser E2E does not save an entry through the UI: the preview runs with sign-in disabled, so a
browser save answers 401 and the page shows its save-failed state. Saving is proved by the backend
`TimeEntryTest` (MockMvc with tokens) and the frontend `RecordPage.test.tsx`.

E2E-RESULT: chromium 4 passed, 0 failed, 0 skipped
