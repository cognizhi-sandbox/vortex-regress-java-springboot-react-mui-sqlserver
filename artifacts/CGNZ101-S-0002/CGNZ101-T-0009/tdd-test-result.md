---
ticket: CGNZ101-T-0009
---
# TDD test result

This ticket adds tests for code that already behaves as specified, so the new tests pass at once; there is no failing (red) run to quote. What the new tests prove is measured by mutation instead.

Measured with Stryker on the four frontend files this sprint changed (`npx stryker run --mutate src/pages/TimeEntryForm.tsx,src/lib/timeEntries.ts,src/components/AreaIcon.tsx,src/routes.tsx`, exit 0):

| File | Mutation score before | After |
| --- | --- | --- |
| `TimeEntryForm.tsx` | 106 caught of 285 (37%) | 87.37% |
| `timeEntries.ts` | 20 of 26 (77%) | 96.15% |
| `AreaIcon.tsx` | 16 of 20 (80%) | 80.00% |
| `routes.tsx` | 13 of 17 (76%) | 76.47% |

PIT (backend) was not run here; the new JUnit tests cover the classes it listed as unreached or surviving.

Gate: `node .vortex/check-versions.mjs && (cd backend && ./mvnw -B -q test) && (cd frontend && npm run typecheck && npm run lint && npm test) && npm run format:check && npm test` — `EXIT:0` (frontend `Tests 121 passed (121)`, root `Tests 14 passed (14)`).

TDD-RESULT: 121 passed, 0 failed
