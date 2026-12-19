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
