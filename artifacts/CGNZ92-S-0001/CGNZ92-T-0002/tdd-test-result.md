---
ticket: CGNZ92-T-0002
---
# TDD result

## Test cases
- CGNZ92-C-0001, C-0002: `HomePage.test.tsx` (one link per primary area in main), `e2e/home.spec.ts` (root route).
- CGNZ92-C-0003: `AppShell.test.tsx` (navigation with Home link to `/`), `e2e/home.spec.ts`.
- CGNZ92-C-0004: `AppShell.test.tsx` (banner, navigation, main, footer order), `frames.test.tsx` (page header).
- CGNZ92-C-0005: `frames.test.tsx`, `PlaceholderPages.test.tsx` (shared empty frame).
- CGNZ92-C-0006: `frames.test.tsx` (error frame, Try again requests the data again).

## Red run
Recorded by the platform, run id 7dc79443-7631-4287-80c8-4143c0cb7d31 (commit tagged `[tdd:red]`): every case failed on an assertion or on the stub.
Two earlier red attempts were invalid or flaky because a Vite process left by the first run held the dev-server lock for the immediate re-run (end-to-end start); the spec change for `e2e/home.spec.ts` was moved to the green commit.

## Green run
Recorded by the platform, run id e97971a7-3755-4f9a-831b-d182dff67e6a (commit tagged `[tdd:green]`): every linked case passed. Locked acceptance run cfe1f5f7-9970-41df-a7f4-3e5326cde816 could not judge the cases (the locked titles carry no key) and is a warning.

## Notes
Locked acceptance `tests/acceptance/site-shell/e2e`: 5 of 6 pass locally. CGNZ92-C-0006 needs a page that requests data from the API and fails; the review data request belongs to the review-entries capability, so the placeholder /review page makes none.
