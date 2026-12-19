---
ticket: CGNZ92-T-0008
---
# Summary — Product access: sign-in, roles and health

CODE-REVIEW: sub-agent — fixed: stuck sign-in screen after a 401 (guard's redirect flag now resets once signed in, with a same-page 10 s loop stop that ends on the failure screen); rejected: none (its second note, `show-details`, is unset, so no component details leak).

## What changed
- Backend: public paths reduced to `/api/auth-config` and `/actuator/health/**`; `/api/hello`, `/api/users/*`, API docs and Swagger now need a token. 401/403 are RFC 9457 `application/problem+json` with `requestId` (the `X-Trace-Id`) via `ProblemDetailsHandlers`. `Roles`, `CurrentUser` added; `MeController` uses `CurrentUser`. `show-components=always` so anonymous health shows `db` status without details.
- Frontend: `RequireSignIn` is the route guard of the whole app (`App.tsx`): signed-out visitors go to the provider at once behind the mockup's sign-in card; failure shows "Sign-in didn't finish" with Try again; two redirects to the same page within 10 s stop on that screen. A 401 to a call with a token ends the session (`setUnauthorizedHandler`). Header shows name and role (`Identity`); `/account` shows name, roles, account id and what the role allows. With no provider configured the guard shows the page (plain e2e runs that way); the API still refuses every call.
- Tests: `AdminSignInTest`, `ReaderSignInTest`, `HealthTest`, `TokenCheckTest` additions, Vitest for guard, header, account page, 401 handler; e2e anonymous 401. Existing Hello/User/Metrics tests now sign in.

## Acceptance criteria
AC 1, 2, 5, 7 covered by C-0037, C-0038, C-0041, C-0043. AC 3, 4, 6, 8, 9, 10 (entries listing, week lock, own/all scoping) need endpoints built by CGNZ92-I-0003/I-0004 (spec discrepancy S1); the 403 and role-claim rules are proven on `/api/me/admin` by `ReaderSignInTest` and `AdminSignInTest`. Cases C-0039, C-0040, C-0042, C-0044, C-0045, C-0046 stay deferred to I-0004.

## Rules
ACC-001: only two public entry points, tested. ACC-002: `@PreAuthorize` on the server, tested per role. API-103: problem details with request id. AVL-004: liveness, readiness (with db) public. Other listed rules: not touched.

## Deviations and gaps
- Mockups MCK-15/16 (not allowed) built as `/review/all` (`EveryonesEntriesPage`: Reader sees the not-allowed frame, Admin an empty frame; the list comes with Review entries). MCK-13/14 differences (rail identity block, avatar, copy button) left; see `design-check.md`. Tokens unchanged.
- No new dependency, entity or schema change. `HelloController` and `UserController` kept (now authenticated), not removed.

## Verification
`node .vortex/check-versions.mjs && (cd backend && ./mvnw -B -q test) && (cd frontend && npm run typecheck && npm run lint && npm test) && npm run format:check && npm test`: exit 0. `npm run test:e2e`: 3 passed. Platform red `d6d97991-70cf-4bed-8357-ae6c5df97e7c`.
