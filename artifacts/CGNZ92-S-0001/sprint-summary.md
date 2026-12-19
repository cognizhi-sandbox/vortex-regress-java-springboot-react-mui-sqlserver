---
artifact: sprint-summary
spec: 1
status: complete
author_role: planning
sprint: CGNZ92-S-0001
capability brief: CGNZ92-I-0001
branch: vortex/sprint/cgnz92-s-0001-516d22ff
upstream: [artifacts/CGNZ92-S-0001/SPRINT-PLAN.md, artifacts/CGNZ92-S-0001/qa-test-report.md]
---

# Sprint summary — CGNZ92-S-0001

## Tickets
| Ticket | Type | Title | Outcome |
| --- | --- | --- | --- |
| CGNZ92-T-0002 | FEATURE | Landing page and shared site shell | DONE. Summary: `CGNZ92-T-0002/summary.md` |
| CGNZ92-T-0004 | Integration QA | Integration QA report | DONE. PASS, `qa-test-report.md` |
| CGNZ92-T-0005 | DEFECT | QA mutation round: tests of site-shell miss too many changes | DONE. Tests only, `CGNZ92-T-0005/fix-note.md` |
| CGNZ92-T-0006 | TASK | Sprint close bundle | This file and `release-notes.md` |

## What shipped
Goal "Bootstrap, landing page and shared site shell" is met. The template's top bar and "Hello, world" page are replaced by a shell with a header (breadcrumb, sign in/out), a 240px left navigation (drawer on mobile), a main area and a footer. The root route is a landing page linking to Record a time entry, Review entries and Account. `/record` and `/review` are placeholders on the shared empty frame. Shared `EmptyFrame`, `ErrorFrame` (Try again), `LoadingFrame` and `PageHeader` components are ready for the two features that follow.

## Divergence from plan
One FEATURE as planned. Two additions: DEFECT-1 (a Prettier whitespace issue in `ARCHITECTURE.md`) fixed in place during QA, and CGNZ92-T-0005 raised from the mutation round (Stryker score 56%, floor 60%). Copy follows the mockups where they differ from the brief ("Account", not "Product access").

## Verification
PASS. See `qa-test-report.md` and `integration-defects-resolution.md`. The full `verify-full` chain exited 0 on its second run.

## Known Issues
The sprint was not conditionally approved and no defect was left open. Warnings recorded for release UAT:
- Locked acceptance case CGNZ92-C-0006: the Review page fetches no data, so no page renders the error frame. Belongs to the review-entries capability (deferral requested in `CGNZ92-T-0002/summary.md`).
- Design residuals (error frame not reachable, loading frame not shown by a page, sample identity data absent) listed under "Design fidelity" in `qa-test-report.md`.
- Other locked acceptance specs fail for capabilities not built yet (record, review, product access).

## Defects Raised
- CGNZ92-T-0005 — mutation score of the site-shell tests below the floor; filed in the QA phase; DONE (tests only; `App.tsx` and `theme.ts` stay untested because `theme.ts` imports outside Stryker's sandbox).
- DEFECT-1 (`ARCHITECTURE.md` Prettier) — found by QA, fixed in place, no ticket. No other defect ticket is recorded in the sprint's artifacts.

## Retrospective
- Went well: the design-check of eight mockups caught copy and sizing differences early, and the per-ticket plan kept the shared frames' interfaces stable.
- Could improve: the root doc written at planning was not run through the format check, which cost a QA round. The error and loading frames have no page that renders them, so they were verified at component level only. The mutation floor was found at QA; running Stryker on the feature ticket would have caught it earlier.

## Compliance / Control Evidence
| Control | Evidence | Location | Status | Exception |
| --- | --- | --- | --- | --- |
| Change verified before release | QA report, PASS | `artifacts/CGNZ92-S-0001/qa-test-report.md` | Satisfied | — |
| Defects dispositioned | 1 fixed in place, 1 ticket merged | `…/integration-defects-resolution.md`, `…/CGNZ92-T-0005/fix-note.md` | Satisfied | — |
| Tests executed | TDD results | `…/CGNZ92-T-0002/tdd-test-result.md`, `…/CGNZ92-T-0005/tdd-test-result.md` | Satisfied | — |
| Acceptance suite | Locked suite partly failing | `…/qa-test-report.md` (E2E warnings) | Exception | C-0006 and later-capability specs, enforced at UAT |
