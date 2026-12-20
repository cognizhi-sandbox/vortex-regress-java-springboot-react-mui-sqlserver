---
ticket: CGNZ101-T-0014
---
# TDD test result

This ticket adds tests for code that already behaves correctly, so there is no failing "red" state of the production code. The strengthening is proved by mutation testing instead.

**Mutation run** (`cd frontend && npx stryker run --mutate "src/pages/ReviewEntriesPage.tsx,src/lib/reviewEntries.ts,src/routes.tsx,src/components/AreaIcon.tsx,src/pages/ReviewEntriesLoading.tsx"`):
`All files 78.52 | ReviewEntriesPage.tsx 71.26 | reviewEntries.ts 94.62 | routes.tsx 80.77 | AreaIcon.tsx 95.24 | ReviewEntriesLoading.tsx 100.00`

**Green** (`verify` slot, exit 0): frontend `Test Files 24 passed (24)`, `Tests 175 passed (175)`; root `Tests 14 passed (14)`; backend `./mvnw -B -q test` exit 0; check-versions, typecheck, lint and format:check pass.
The backend run includes the new `HolidaysClientTest` and `ExpiringCacheTest` cases.

TDD-RESULT: 189 passed, 0 failed
