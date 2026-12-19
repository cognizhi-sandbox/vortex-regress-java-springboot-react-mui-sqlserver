---
ticket: CGNZ92-T-0008
---
# TDD result

## Test cases
- CGNZ92-C-0037: `TokenCheckTest` (anonymous GET/POST to the entries API: 401 problem details with requestId); `e2e/home.spec.ts` anonymous 401 on sample paths (no key).
- CGNZ92-C-0038: `auth/session.test.tsx` "sends a signed-out visitor to the provider with no content shown" (the locked Playwright acceptance test drives the real redirect).
- CGNZ92-C-0041: `HealthTest` (anonymous health, liveness, readiness 200; `components.db.status` UP; no details).
- CGNZ92-C-0043: `TokenCheckTest` (token from another tenant: 401 problem details).
- Also: `AdminSignInTest`, `ReaderSignInTest` (role claim, 403 problem details), sample paths closed, guard loop stop, 401 handler, header identity, Product access page.

## Red run
Platform red run `7e2d9b71` was not valid (e2e report missing: a zombie Vite lock file in `frontend/node_modules/.vite/lock` blocked the second server start); after removing the stale lock, valid red run `d6d97991-70cf-4bed-8357-ae6c5df97e7c` at 6c9f441: C-0037, C-0038, C-0041, C-0043 each `assertion_failure`.

## Green run
Full gate at the green commit: `node .vortex/check-versions.mjs && (cd backend && ./mvnw -B -q test) && (cd frontend && npm run typecheck && npm run lint && npm test) && npm run format:check && npm test` exit 0 (frontend 93 tests, root 14 tests); `npm run test:e2e` 3 passed. Platform green run id: see the ticket comment.

## Notes
Red run id d6d97991-70cf-4bed-8357-ae6c5df97e7c. The platform's e2e reruns collide with a stale Vite command-lock left by the previous run (a defunct process still counts as alive); deleting `frontend/node_modules/.vite/lock/*.json` before a run fixes it.
