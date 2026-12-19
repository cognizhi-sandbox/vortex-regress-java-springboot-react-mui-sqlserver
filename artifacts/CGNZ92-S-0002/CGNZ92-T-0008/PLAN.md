# Plan — CGNZ92-T-0008 Product access: sign-in, roles and health

Change: `cgnz92-i-0002-product-access-sign-in-rol`. Read `design.md` first (D1-D6, Planning notes, Spec discrepancies). Builds: Spring Boot API (Spring MVC controller, Spring Security rule), React app (route, MUI screen). Stack: Spring Security 7.2.0, react-oidc-context 3.3.1, oidc-client-ts 3.5.0, Actuator, JUnit, Vitest, Playwright. No dependency, entity or schema change.

## Objective
Sign-in is the only way in; the server enforces Admin/Reader; health answers openly with app and db status.

## Steps
1. Backend `config/SecurityConfig.java`: reduce `PUBLIC_API` to `/api/auth-config` and `/actuator/health/**`, remove the `GET /api/users/*` permit; add `AuthenticationEntryPoint` (401) and `AccessDeniedHandler` (403) writing `application/problem+json` with `X-Trace-Id` as request id (design D1, Planning notes). Close or remove `HelloController`/`UserController` and update their tests.
2. New `account/Roles` (`ADMIN`, `READER`) and `account/CurrentUser` (token subject); keep `/api/me` and `/api/me/admin` as the tested role example (D2, D3).
3. `application.properties`: `management.endpoint.health.show-components=always`, no `show-details` (D4).
4. Frontend: route-level guard in `App.tsx` calling `signIn()` automatically, shared loading frame while resolving, shared error frame with Try again on failure; retire `RequireSignIn`; 401 in `apiFetch` triggers sign-in; header shows name and role and Sign out; `/account` becomes Product access (name, roles); drop `HomePage`'s `/api/users/1` call (D5).
5. Tests (D6): `AdminSignInTest`, `ReaderSignInTest` with `TestIssuer` tokens, anonymous 401 problem-details, foreign issuer 401, anonymous health with `db`; Vitest for the guard and header; `e2e/home.spec.ts`: signed out lands on sign-in, anonymous API 401.

## Design reference
Exports in `artifacts/CGNZ92-S-0002/design/` (see `MANIFEST.md`): sign-in guard `mockup-sign-in.html` (390: `-mobile`), failure `mockup-sign-in-failed.html`, Product access at `/account` `mockup-account.html`, shared not-allowed state `mockup-not-allowed.html` (each with a `-mobile` variant, 390×844; others 1440×900). Render the route beside the mockup to check.

## Ownership
As in the ticket description. Deferred to CGNZ92-I-0004: cases C-0039, C-0040, C-0042, C-0044, C-0045, C-0046.

## Definition of Done
AC-1 to AC-10 of the ticket, proven on `/api/me/admin` where the spec's endpoint is built later; linked cases C-0037, C-0038, C-0041, C-0043 pass; app builds and unit and E2E suites are green.
