---
artifact: integration-defects-resolution
spec: 1
status: complete
author_role: validation
sprint: CGNZ92-S-0004
capability brief: CGNZ92-I-0004
branch: vortex/sprint/cgnz92-s-0004-44982ec9
downstream: [artifacts/CGNZ92-S-0004/qa-test-report.md]
---

# Integration defects resolution — CGNZ92-S-0004

No functional defect was found: every scenario of the change holds (see `qa-test-report.md`). One design-fidelity difference was fixed in place.

## DESIGN-1: Lock a week dialog lacks the mockup's structure

- Mockups: CGNZ92-MCK-29, CGNZ92-MCK-30 (no covering scenario; design fidelity only).
- Found: the dialog showed a bare title, one paragraph and a field labelled "Date". The mockup shows a lock badge, a close button, the label "A date in the week", the helper "Weeks run Monday to Sunday.", a "Week to lock" Monday to Sunday preview and two explanatory bullets.
- Round 1: rebuilt `frontend/src/components/LockWeekDialog.tsx` to that structure; renamed the field label in `ReviewPage.test.tsx`. Result: `npm run typecheck`, `npm run lint`, `npm test` (108 passed) and the whole verify-full green; re-measured, screenshots show the elements.
- Left: the mockup's "Open" status chip is not built, because the API does not report whether a week is locked (RESIDUAL in the report).
- Status: FIXED-IN-PLACE.

## Summary

| ID | Defect | Rounds | Status | DEFECT ticket |
| --- | --- | --- | --- | --- |
| DESIGN-1 | Lock a week dialog differs from MCK-29/30 | 1 | FIXED-IN-PLACE | — |

INTEGRATION_DEFECTS_RESOLUTION: COMPLETE
