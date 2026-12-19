---
artifact: tdd-test-result
spec: 1
status: complete
author_role: validation
sprint: CGNZ92-S-0001
ticket: CGNZ92-T-0005
capability brief: CGNZ92-I-0001
branch: vortex/fix/CGNZ92-T-0005-qa-mutation-round-the-tests-of-site-shel-df04b7ba
upstream: [artifacts/CGNZ92-S-0001/CGNZ92-T-0005/fix-note.md]
---

# TDD result — CGNZ92-T-0005

This ticket adds tests only, so "red" is the mutation run the platform measured at af99bf0 (surviving mutants listed in the ticket): site-shell 56%, below the 60% floor. There is no failing unit test before the change; every new test passes on unchanged production code, and each kills mutants.

## Green
- `cd frontend && npm test`: `Test Files  9 passed (9)`, `Tests  89 passed (89)`, run after the last edit.
- `cd frontend && npx stryker run` (local measurement, whole frontend), exit 0: all files 81.28% covered score; `AppShell.tsx` 85.71%, `icons.tsx` 100%, `ErrorFrame.tsx` 85.71%, `HomePage.tsx` 79.49%, `PageHeader.tsx` 100%, `Frame.tsx` 25%, `App.tsx` and `theme.ts` 0% (no test reaches them, see fix-note).
- `npm run typecheck` and `npm run lint` in `frontend/`: no output beyond the command lines, exit 0.

TDD-RESULT: green frontend 89 passed, 0 failed (no linked test case; a2a_run_tests refused)
