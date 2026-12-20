---
ticket: CGNZ101-T-0004
sprint: CGNZ101-S-0001
---
# Fix note

Root cause: the site-shell tests checked structure (a link exists, a frame exists) but not the values a person sees, so most planted bugs in copy, routes, icons and branches survived (Stryker 31%, floor 60%). No product code is wrong.

Fix: tests only, no change to code, Stryker configuration or the locked acceptance suite. New: `lib/areas.test.ts` (exact copy and paths), `components/AreaIcon.test.tsx`, `Footer.test.tsx`, `PageHeader.test.tsx`, `LoadingState.test.tsx`, `ErrorStateFrame.test.tsx` (default and custom title, request reference, Home link in and out of a router, retry, empty frame), `AppShell.nav.test.tsx` (rail links, active page, narrow-screen drawer open, close, follow link, brand link), `pages/PlaceholderPage.test.tsx`, `pages/LandingPage.copy.test.tsx`, and two cases in `routes.test.tsx`.

Files: all under `frontend/src/`, listed above.

CODE-REVIEW: self-review — no sub-agent was run for this tests-only diff; read the diff: no product code changed, no test is order-dependent (matchMedia stub is unset in afterEach), the AreaIcon path regex is the only loose assertion and is paired with a distinctness check; no findings to fix.
