## Context

New Spring Boot backend (`backend/`) and React/MUI frontend (`frontend/`). Sign-in settings come from the environment (`OIDC_ISSUER_URI`, `OIDC_JWK_SET_URI`, `OIDC_CLIENT_ID`, `OIDC_AUDIENCE`, `OIDC_SCOPE`, `OIDC_ROLES_CLAIM`).

## Decisions

- **D1 Resource server.** Spring Security 7 validates the Entra ID JWT (issuer, audience, signature). A converter maps the `roles` claim to `ROLE_Admin` / `ROLE_Reader`. All requests need authentication except the health endpoints, listed once as the public entry points in `config/SecurityConfig.java`.
- **D2 Server-side roles.** Admin-only endpoints (all entries listing, week lock) carry `@PreAuthorize("hasRole('Admin')")`; a Reader gets 403 as a problem-details response. The frontend hides the controls but never decides access.
- **D3 Own-entry scoping.** Entry queries filter by the token's subject unless the caller is Admin and asks for everyone's entries.
- **D4 Health.** Actuator `/actuator/health` with liveness and readiness; readiness includes the database indicator. Public, no sign-in.
- **D5 Frontend.** `react-oidc-context` with oidc-client-ts; pages are wrapped in `RequireSignIn`; API calls go through `apiFetch()`, which adds the access token. The "Everyone's entries" control renders only when the user has the Admin role.
- **D6 Tests.** `AdminSignInTest` and `ReaderSignInTest` use `TestIssuer` tokens; an anonymous-request test covers 401; a health test covers the public endpoint.

## Rules this capability touches

ACC-001 (D1), ACC-002 (D2), AVL-004 (D4), SEC rules for token validation (D1).

## Planning notes (CGNZ92-T-0007)

Stage 0 read: `config/SecurityConfig.java`, `account/MeController.java`, `application.properties`, `frontend/src/App.tsx`, `auth/RequireSignIn.tsx`, `.github/workflows/ci.yml`, and the locked suite `tests/acceptance/product-access/`.

**Measured state.** The resource server, issuer+audience validation, role mapping to `ROLE_<role>`, `/api/me`, `/api/me/admin` (Admin example) and the foreign-issuer test exist. Gaps: `PUBLIC_API` still permits `/api/hello`, `/v3/api-docs/**`, `/swagger-ui/**`; `GET /api/users/*` is public; 401/403 have an empty body (API-103); anonymous health shows only the overall status; `RequireSignIn` is a button on `AccountPage` only, and `HomePage` calls `/api/users/1` unsigned. No new dependency, table or entity.

**Phases (one FEATURE, CGNZ92-T-0008).** 1 Backend: close public paths, problem-details 401/403, `Roles`, `CurrentUser`, `show-components=always`. 2 Frontend: redirecting route guard, 401 triggers sign-in, header identity, Product access page. 3 Test harness: `AdminSignInTest`, `ReaderSignInTest` (TestIssuer tokens), anonymous 401, foreign tenant 401, health with `db`, Vitest for the guard, Playwright signed-out redirect in `e2e/home.spec.ts`. 4 CI: not needed, `ci.yml` already runs on pushes and pull requests to `vortex/**`.

**Decisions on the brief's open questions** (not decided by the owner; planning assumption, reversible): a signed-in person with neither role is treated as a Reader for their own entries; API docs require sign-in; the Product access page shows name and roles (health stays in the footer).

## Spec discrepancies

- **S1 Endpoints the spec exercises do not exist.** R-0002.01/.02, R-0009.01, R-0010.01-.03 call `GET /api/time-entries/all`, `POST /api/weeks/lock` and an own-entries listing, built by Review entries (CGNZ92-I-0004) and Record (CGNZ92-I-0003). Resolution: this FEATURE proves the 403 and role-claim rules on `/api/me/admin` and ships `Roles`/`CurrentUser`; test cases C-0039, C-0040, C-0042, C-0044, C-0045, C-0046 are deferred to CGNZ92-I-0004. The scenarios stay in the FEATURE's acceptance criteria unchanged.
- **S2 Health scenario** says "status of the application and of the database"; today an anonymous caller sees one overall status. Fixed by D4 with `show-components=always` (no details).
- **S3 `PUBLIC_API`** contradicts R-0001 ("no anonymous access") until the sample paths are closed. Covered by task 1.2.
