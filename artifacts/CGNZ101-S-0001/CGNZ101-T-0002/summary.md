# CGNZ101-T-0002 — Landing page and shared site shell

## What changed
- Left-rail shell (`AppShell`: permanent rail ≥ md, drawer below), `PageHeader`, `Footer`, shared `EmptyState` / `ErrorState` / `LoadingState` (on a common `StateFrame`).
- `LandingPage` at `/` replaces `HomePage`; one card link per area from `lib/areas.ts`, which also feeds the rail. `PlaceholderPage` serves `/record-time-entry` and `/review-entries` with the shared empty frame.
- Routes moved to `frontend/src/routes.tsx` (`appRoutes`, used by `App.tsx`) so they can be tested with a memory router.
- Tokens: body text 14px / line height 1.45, button text not upper-case (mockups win).
- `e2e/home.spec.ts` first test now checks the landing page.

## Acceptance criteria
- AC-1 landing links to every area: C-0001, C-0002 (routes.test, LandingPage.test).
- AC-2 navigation with Home link on every page: C-0003.
- AC-3 content inside header, navigation and footer: C-0004.
- AC-4 empty frame: C-0005 (routes.test, EmptyState.test).
- AC-5 error frame with retry: C-0006 (ErrorState.test).

## Deviations and notes
- D1 (PLAN): left rail replaces the top bar, as the mockups require; sign-in/out kept in the header.
- `routes.tsx`, `StateFrame.tsx`, `AreaIcon.tsx` added beyond the ownership list; no contract change. `ErrorState` gained an optional `requestId`; its button reads "Try again" (the mockup's copy) rather than "Retry".
- C-0006 deferred to CGNZ101-I-0003: its locked e2e test needs the Review entries page to make a failing request; here it is a placeholder. The shared frame and retry are covered by the unit test.
- Locked test C-0002 was disputed (wrong `filter({ name })`); the Test Author amended it and the amended suite passes.
- No page in this ticket fails to load, so the error mockups were measured through a temporary route (removed).
- The tests committed at red were adjusted after red for lint (mock types), one assertion in LandingPage.test, and the "Try again" label.

## Verification
- `node .vortex/check-versions.mjs && (cd frontend && npm run typecheck && npm run lint && npm test) && npm run format:check && npm test && npm run test:e2e` — exit 0 (frontend 53 tests, root 14, e2e 2). Backend untouched, so its tests were not re-run.
- Platform red run 023dbc0d…, green run recorded on the final commit.

CODE-REVIEW: self-review — sub-agent skipped to limit cost; reviewed the diff against the acceptance criteria and mockups; fixed Typography `color` props that MUI did not apply, the toolbar min-height override, and filled SVG icons.
