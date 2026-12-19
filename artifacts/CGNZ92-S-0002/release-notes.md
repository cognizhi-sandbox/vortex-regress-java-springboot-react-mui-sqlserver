---
artifact: release-notes
spec: 1
status: complete
author_role: planning
sprint: CGNZ92-S-0002
capability brief: CGNZ92-I-0002
branch: vortex/sprint/cgnz92-s-0002-e27a9a9e
upstream: [artifacts/CGNZ92-S-0002/qa-test-report.md]
---

# Release notes — CGNZ92-S-0002

## Added
- Sign-in with Microsoft Entra ID is required for every page. A signed-out visitor is sent to sign in and returns to the page they asked for. (CGNZ92-T-0008)
- Roles Admin and Reader, read from the account's `roles` claim. The header shows the name and role; the Account page lists name, roles and account id. (CGNZ92-T-0008)
- Sign out ends the session in this app. (CGNZ92-T-0008)
- A failure screen ("Sign-in didn't finish") with Try again, and a not-allowed screen for a Reader who opens an Admin-only page. (CGNZ92-T-0008)
- Server checks: no or foreign-tenant token gives 401, a Reader on an Admin-only action gives 403, both as problem details with a request id. (CGNZ92-T-0008)
- Health endpoints answer without sign-in; readiness reports the database. (CGNZ92-T-0008)

## Changed
- `/api/hello`, `/api/users/*`, API docs and Swagger now need a sign-in. Only `/api/auth-config` and the health endpoints are public. (CGNZ92-T-0008)

## Upgrade notes
No migration or schema change. Sign-in settings come from the environment: `OIDC_ISSUER_URI`, `OIDC_JWK_SET_URI`, `OIDC_CLIENT_ID`, `OIDC_AUDIENCE`, `OIDC_SCOPE`, `OIDC_ROLES_CLAIM`. With none set the page guard shows pages, but the API still refuses every call.

## Not included
- Listing entries, "Everyone's entries" data and week lock: Record a time entry and Review entries (CGNZ92-I-0003, CGNZ92-I-0004) build them on these rules.

## Verification
Verified at integration QA, PASS: `artifacts/CGNZ92-S-0002/qa-test-report.md`.

## Compliance / Control Evidence
| Control | Evidence | Location | Status | Exception |
| --- | --- | --- | --- | --- |
| Release contents recorded | this file | `artifacts/CGNZ92-S-0002/release-notes.md` | Satisfied | — |
| Release verified before land | QA PASS verdict | `artifacts/CGNZ92-S-0002/qa-test-report.md` | Satisfied | — |
