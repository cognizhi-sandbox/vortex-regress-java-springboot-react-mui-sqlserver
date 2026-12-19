---
artifact: sprint-summary
spec: 1
status: complete
author_role: planning
sprint: CGNZ92-S-0002
capability brief: CGNZ92-I-0002
branch: vortex/sprint/cgnz92-s-0002-e27a9a9e
upstream: [artifacts/CGNZ92-S-0002/SPRINT-PLAN.md, artifacts/CGNZ92-S-0002/qa-test-report.md]
---

# Sprint summary — CGNZ92-S-0002

## Tickets
| Ticket | Type | Title | Outcome |
| --- | --- | --- | --- |
| CGNZ92-T-0008 | FEATURE | Product access: sign-in, roles and health | DONE. Summary: `CGNZ92-T-0008/summary.md` |
| CGNZ92-T-0009 | Integration QA | Integration QA report | DONE. PASS, `qa-test-report.md` |
| CGNZ92-T-0010 | TASK | Sprint close bundle | This file and `release-notes.md` |

## What shipped
Goal "Product access: sign-in, roles and health" is met for what the sprint could build. The whole app now requires Microsoft Entra ID sign-in: a signed-out visitor is sent to the provider behind the sign-in card and returns to the requested page. The backend answers 401 to any call without a valid token (including another tenant's) and 403 to a Reader on Admin-only actions, as RFC 9457 problem details carrying the request id. Only `/api/auth-config` and the health endpoints (liveness, readiness with database status) are public. The header shows the signed-in name and role, `/account` lists name, roles and account id, and sign out ends the session. Admin-only `/review/all` shows the not-allowed frame to a Reader.

## Divergence from plan
One FEATURE as planned, no defect tickets. Acceptance criteria 3, 4, 6, 8, 9 and 10 (entries listing, week lock, own-versus-all scoping) need endpoints built by CGNZ92-I-0003 and CGNZ92-I-0004; the 403 and role-claim rules are proven on `/api/me/admin` instead. Cases C-0039, C-0040, C-0042, C-0044, C-0045 and C-0046 stay deferred to I-0004.

## Verification
PASS. `verify-full` exited 0 on the integrated branch (backend 57 tests, frontend 95, root 14, e2e 3). See `qa-test-report.md` and `integration-defects-resolution.md`.

## Known Issues
The sprint was not conditionally approved and no defect ticket is open. Warnings for release UAT:
- Locked acceptance specs C-0039, C-0022, C-0019 fail: the entries and week-lock endpoints do not exist yet (I-0003, I-0004).
- Locked spec C-0038 (`product-access/e2e`): its stand-in provider sends no CORS header, so the app correctly shows "Sign-in didn't finish". A test-fixture fault, left for UAT triage. Its leftover port 9181 broke the site-shell C-0001 spec as a knock-on.
- Design differences from mockups MCK-13/14 (rail identity block, avatar, copy button) left; see `CGNZ92-T-0008/design-check.md`.

## Defects Raised
None.

## Retrospective
- Went well: the 401/403 and sign-in rules are tested per role on the server, and the first verify-full run was green. A code-review pass caught a stuck sign-in screen after a 401 before QA.
- Could improve: acceptance criteria were written for endpoints that belong to later capabilities, so six scenarios could only be proven indirectly. The locked provider stand-in in the acceptance suite needs a CORS header; it should be checked before it is locked. A zombie Vite process cost one QA rerun.

## Compliance / Control Evidence
| Control | Evidence | Location | Status | Exception |
| --- | --- | --- | --- | --- |
| Change verified before release | QA report, PASS | `artifacts/CGNZ92-S-0002/qa-test-report.md` | Satisfied | — |
| Defects dispositioned | None found | `…/integration-defects-resolution.md` | Satisfied | — |
| Tests executed | TDD results | `…/CGNZ92-T-0008/tdd-test-result.md` | Satisfied | — |
| Acceptance suite | Locked suite partly failing | `…/qa-test-report.md` (E2E warnings) | Exception | Later-capability specs and C-0038 fixture, enforced at UAT |
