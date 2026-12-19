---
ticket: CGNZ92-T-0002
---
# Summary

Replaced the template's top bar and "Hello, world" page with a left-rail shell (header with breadcrumb and sign-in/out, 240px navigation, `main`, footer), a landing page at `/` linking to Record, Review and Account, placeholder pages `/record` and `/review` on the shared empty frame, and shared `EmptyFrame`, `ErrorFrame` (Try again), `LoadingFrame` and `PageHeader`. Mobile uses a drawer opened from the header.

## Files
- `frontend/src/components/`: `AppShell`, `Frame`, `EmptyFrame`, `ErrorFrame`, `LoadingFrame`, `PageHeader`, `icons`, `areas`; tests `AppShell.test`, `frames.test`.
- `frontend/src/pages/`: `HomePage` (landing), `RecordPage`, `ReviewPage`; tests.
- `frontend/src/App.tsx` (routes), `frontend/src/theme.ts` and `design/tokens.mui.json` (body 14px, buttons not uppercase, 36/48px tall: the mockups win), `e2e/home.spec.ts` (root-route and navigation smoke).

## AC coverage
Landing page: HomePage test, e2e. Global navigation: AppShell test, e2e. Shared layout: AppShell test. Empty frame: frames and placeholder tests. Error frame with retry: frames test.

## Decisions and deviations
- The third landing link is named "Account" (the mockup's copy), not "Product access".
- No identity block or role chip in rail/header: the app has no user details when read client-side; sign in/out stays in the header.
- `/review` makes no data request yet, so locked `CGNZ92-C-0006` (a failed `/api/` call on the review page) fails; it belongs to the review-entries capability (deferral requested).
- The "Record a time entry" call to action is a button, so the page keeps exactly one link with that name (locked test).
- Design check: `design-check.md` (8 mockups measured). Error frame measured on a temporary route, removed.
- `npm run format:check` fails on `ARCHITECTURE.md` (planning doc, not touched); everything else passes.

## Verification
- `cd frontend && npm run typecheck && npm run lint && npm test`: pass (52 tests).
- `npm test` (root): pass. `npm run test:e2e`: 3 passed.
- `npm run test:acceptance:e2e -- site-shell`: 5 passed, 1 failed (C-0006, above).

CODE-REVIEW: sub-agent — fixed: breadcrumb with a trailing slash, aria-expanded on the menu button, brand link's duplicate "home" name; rejected: Product access name (mockup copy wins), button vs link for the call to action (locked test needs one link per area), Go to Home as router link (ErrorFrame stays router-free, BASE_URL is the router basename), token change (mockup wins rule), duplicate AREAS list and skip link (out of scope).
