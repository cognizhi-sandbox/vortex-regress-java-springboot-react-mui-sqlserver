---
artifact: integration-defects-resolution
spec: 1
status: complete
author_role: validation
sprint: CGNZ101-S-0001
capability brief: CGNZ101-I-0001
branch: vortex/sprint/cgnz101-s-0001-9595197e
---

# Integration defects resolution — CGNZ101-S-0001

## D1 — Mobile state frame buttons not stacked (design difference, CGNZ101-MCK-8)
- Scenario: none violated (Shared state frames / A page fails to load still holds). Found in the design pass.
- Failure: the mockup stacks "Try again" and "Go to Home" as full-width 48px buttons at 390px; the build showed them inline at 37px high (measure.json: box 324x48 vs 111x37 and 105x37).
- Round 1: `frontend/src/components/StateFrame.tsx`: the actions row is a column, stretched, with 48px buttons below the `sm` breakpoint. Re-measured: the box differences are gone (`qa/design/CGNZ101-MCK-8.measure.json`). No separate failing test was committed first: the failure is visual and has no unit-test assertion.
- Result: FIXED. Full `verify-full` after the change: all steps passed (see integration-test-result.md for the one E2E start-up flake).

## Summary

| ID | Title | Rounds | Result | DEFECT ticket |
| --- | --- | --- | --- | --- |
| D1 | Mobile state frame buttons not stacked | 1 | FIXED | none |

INTEGRATION_DEFECTS_RESOLUTION: COMPLETE
