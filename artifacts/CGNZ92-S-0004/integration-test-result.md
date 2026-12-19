---
artifact: integration-test-result
spec: 1
status: complete
author_role: validation
sprint: CGNZ92-S-0004
capability brief: CGNZ92-I-0004
branch: vortex/sprint/cgnz92-s-0004-44982ec9
downstream: [artifacts/CGNZ92-S-0004/qa-test-report.md]
---

# Integration test result — CGNZ92-S-0004

## Commands run

```
bash scripts/retry.sh "npm ci" && (cd frontend && ...npm ci) && (cd backend && ...dependency:go-offline)   # install, exit 0
(cd backend && ./mvnw -B -q package -DskipTests) && (cd frontend && npm run build)                       # build, exit 0 (jar + frontend/dist)
npm run test:e2e        # last step of verify-full; playwright test, projects: chromium only (npx playwright test --list: 5 tests in 3 files)
```

Playwright summary line: `5 passed (8.1s)`

## Results

| Spec | Result | Notes |
| --- | --- | --- |
| e2e/home.spec.ts › [CGNZ92-C-0003] global navigation links back to the landing page | pass | |
| e2e/home.spec.ts › [CGNZ92-C-0001] root route shows the landing page with a link to every primary area | pass | |
| e2e/home.spec.ts › API answers 401 problem details to an anonymous call | pass | |
| e2e/record-time-entry.spec.ts › record page shows the form and rejects 25 hours | pass | |
| e2e/review-entries.spec.ts › review page opens with its heading and the record action | pass | the only project E2E of this sprint's page |

No spec file ran none of its tests; no test was skipped.

## Locked acceptance suite (warning only, enforced at release UAT)

Run with `npm run test:acceptance` and `npm run test:acceptance:e2e`, and again with `VORTEX_INTERFACE_URL_HOLIDAYS_V3=http://localhost:9182 VORTEX_INTERFACE_URL_NOTIFICATION_V1=http://localhost:9183`, because `backend/src/test/resources/application-acceptance.properties` points neither outside service at its stand-in. Failures are listed in `qa-test-report.md` under E2E Test Status; they are not fixed here.

E2E-RESULT: chromium 5 passed, 0 failed, 0 skipped
