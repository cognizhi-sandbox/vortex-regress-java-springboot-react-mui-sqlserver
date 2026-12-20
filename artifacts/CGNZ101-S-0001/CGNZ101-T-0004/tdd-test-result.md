---
ticket: CGNZ101-T-0004
sprint: CGNZ101-S-0001
---
# TDD test result

This ticket adds tests for code that is already correct, so there is no failing product test to show. The "red" is the measured mutation score and the "green" is the score after the tests.

Before (Sprint QA at f053a7c05752): site-shell mutation score 31%, floor 60%.

After: `cd frontend && npx stryker run` (exit 0), same configuration, nothing narrowed:
`All files | 92.41 | 92.70 | 292 killed(+) ... | 23 survived | 1 no coverage`
Per file (mutation score): areas.ts 100, AreaIcon.tsx 94.12, AppShell.tsx 79.25, EmptyState/ErrorState/Footer/LoadingState/PageHeader/PlaceholderPage 100, routes.tsx 88.89, StateFrame.tsx 55.56, LandingPage.tsx 46.15 (survivors are conditionals in styling props).

Unit tests: `cd frontend && npm test`: `Test Files 18 passed (18)`, `Tests 81 passed (81)` (53 before). Also green: check-versions, typecheck, lint, `npm run format:check`, root `npm test` (14 passed). Playwright was not re-run: no product or e2e code changed.

TDD-RESULT: 81 passed, 0 failed
