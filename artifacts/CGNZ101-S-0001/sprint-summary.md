---
artifact: sprint-summary
spec: 1
status: complete
author_role: planning
sprint: CGNZ101-S-0001
capability brief: CGNZ101-I-0001
branch: vortex/sprint/cgnz101-s-0001-9595197e
upstream: [artifacts/CGNZ101-S-0001/SPRINT-PLAN.md, artifacts/CGNZ101-S-0001/qa-test-report.md]
---

# Sprint summary — CGNZ101-S-0001

Goal: CGNZ101-I-0001, Bootstrap, landing page and shared site shell.

## Tickets
| Key | Type | Title | Outcome |
| --- | --- | --- | --- |
| CGNZ101-T-0002 | feature | Landing page and shared site shell | Merged |
| CGNZ101-T-0003 | validation | Integration QA | Passed; D1 fixed in place |
| CGNZ101-T-0004 | defect | Site-shell tests missed planted bugs (Stryker 31%, floor 60%) | Merged; tests only, no product change |
| CGNZ101-T-0005 | task | Sprint close bundle | This record |

## What shipped
- Landing page at `/` with one card per area (Record a time entry, Review entries), replacing the template's sample home page.
- Left navigation rail on every page (product name links home, both areas, Account, active page highlighted), a drawer on narrow screens, shared page header and footer.
- Shared Empty, Error (with retry) and Loading state frames.
- `/record-time-entry` and `/review-entries` open a "Nothing here yet" page inside the frame until those features ship.

## Divergence from plan
- The error frame's button reads "Try again" (mockup copy), not "Retry".
- Acceptance case C-0006 (page fails to load, end to end) is deferred to CGNZ101-I-0003: no page loads data yet. The frame and retry are covered by a Vitest case.
- Locked test C-0002 was disputed and amended by the Test Author.
- Extra files beyond the ownership list (`routes.tsx`, `StateFrame.tsx`, `AreaIcon.tsx`); no contract changed.

## Verification
PASS. See `qa-test-report.md` and `integration-test-result.md`: the full gate passed on the integrated branch, Playwright 2 passed. One mobile design difference (D1, stacked state-frame buttons) was fixed (`integration-defects-resolution.md`).

## Defects Raised
None raised against other work. CGNZ101-T-0004 was the mutation-round defect, closed in this sprint.

## Retrospective
Went well: the shared frame is reused by both later features; mockups were measured against the build.
Could improve: the first tests checked structure, not visible copy, so mutation testing caught most planted bugs; assert exact copy and routes from the start. Remaining design residuals (breadcrumb, mobile bar title, Review entries copy) belong to the features that own those pages.

## Compliance / Control Evidence
| Control | Evidence |
| --- | --- |
| Acceptance criteria | `qa-test-report.md` scenario verdicts |
| Design fidelity | `qa-test-report.md` Design fidelity; `qa/design/` |
| Tests | `CGNZ101-T-0002/tdd-test-result.md`, `CGNZ101-T-0004/tdd-test-result.md` |
