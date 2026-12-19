---
artifact: integration-test-result
spec: 1
status: complete
author_role: validation
sprint: CGNZ92-S-0002
capability brief: CGNZ92-I-0002
branch: vortex/sprint/cgnz92-s-0002-e27a9a9e
downstream: [artifacts/CGNZ92-S-0002/qa-test-report.md]
---

# Integration test result — CGNZ92-S-0002

## Commands run

`node .vortex/check-versions.mjs && (cd backend && ./mvnw -B -q test) && (cd frontend && npm run typecheck && npm run lint && npm test) && npm run format:check && npm test && npm run test:e2e` (the declared `verify-full`), exit 0. The last step, `npm run test:e2e` (`playwright test`, project chromium, backend :8180 and Vite :5180 started by Playwright), printed:

```
Running 3 tests using 3 workers
  3 passed (6.6s)
```

## Results

| Spec | Result | Notes |
| --- | --- | --- |
| e2e/home.spec.ts › [CGNZ92-C-0001] root route shows the landing page with a link to every primary area | passed | |
| e2e/home.spec.ts › [CGNZ92-C-0003] global navigation links back to the landing page from every page | passed | |
| e2e/home.spec.ts › the API answers 401 problem details to an anonymous call, on the sample paths too | passed | covers CGNZ92-R-0001.01 |

No test skipped; no spec file ran none of its tests.

E2E-RESULT: chromium 3 passed, 0 failed, 0 skipped
