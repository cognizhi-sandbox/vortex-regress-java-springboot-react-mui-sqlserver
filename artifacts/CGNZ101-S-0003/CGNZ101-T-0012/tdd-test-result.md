---
ticket: CGNZ101-T-0012
---
# TDD result

## Notes
Linked cases: CGNZ101-C-0006 to C-0021. The platform records red and green; red run id `ddf537be-4b3e-419e-b9f3-8356e18b4255` (valid; C-0006 and C-0015 already passed, existing behaviour). Green run id is in the ticket comment.

Full gate run before hand-off: `node .vortex/check-versions.mjs && (cd backend && ./mvnw -B -q test) && (cd frontend && npm run typecheck && npm run lint && npm test) && npm run format:check && npm test` exit 0. Locked acceptance specs run per file: holidays, week-locks and the browser spec pass; entries spec passes (run together, later files get 401 from the shared JWK cache).
