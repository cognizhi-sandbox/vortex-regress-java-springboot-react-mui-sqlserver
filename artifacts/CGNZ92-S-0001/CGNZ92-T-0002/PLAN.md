# PLAN — CGNZ92-T-0002 Landing page and shared site shell

## Objective
Build the whole `cgnz92-i-0001-bootstrap-landing-page-and` change in `frontend/`. Read `design.md` of the change first (Planning notes hold the fixed contracts). System design component: React; stack: React Router, MUI, TanStack Query, Vitest, Testing Library, Playwright.

## Design reference
Exports in `artifacts/CGNZ92-S-0001/design/` (see MANIFEST.md): render the route beside its mockup at the stated viewport.
- `/` default 1440: mockup-landing-page.html; 390: mockup-landing-page-mobile.html
- `/record` default 1440: mockup-site-shell.html; 390: mockup-site-shell-mobile.html
- `/review` empty frame 1440: mockup-empty-state.html; 390: mockup-empty-state-mobile.html
- error frame (any page) 1440: mockup-error-state.html; 390: mockup-error-state-mobile.html

## Steps
1. Boilerplate (tasks 1.x): keep tooling; replace the sample-page e2e spec with a root-route smoke spec.
2. Shell (3.x): rework `AppShell.tsx` to header (banner), 240px left rail (navigation: Home, Record a time entry, Review entries, Account) with current-page highlight, `main` content area, footer (contentinfo); keep sign-in/out buttons in the header. Responsive per mobile mockups. Nav top must sit above main's top (strict) in the acceptance spec.
3. Frames (4.x): `EmptyFrame`, `ErrorFrame` (Try again button calls a supplied `onRetry`), `LoadingFrame`, and a `PageHeader` (title, one-line description, action on the right). Colours from the theme only.
4. Landing (2.x): `HomePage.tsx` becomes the landing page with three links in `main`: Record a time entry `/record`, Review entries `/review`, Product access `/account`. Remove the user fetch.
5. Routes: `/record` and `/review` placeholder pages using `EmptyFrame` ("coming" message); register in `App.tsx`.
6. Tests: Vitest per component (landing links, shell landmarks, empty/error with retry re-requesting data, loading) and update `AppShell.test.tsx`/`HomePage.test.tsx`; run the locked acceptance spec at `tests/acceptance/site-shell/e2e` against the result.

## File ownership
frontend/src/App.tsx; frontend/src/components/*; frontend/src/pages/{HomePage,RecordPage,ReviewPage}.tsx and tests; e2e/home.spec.ts. Nothing under backend/, tests/acceptance/, or root docs.

## Definition of Done
AC-1 to AC-5 of the ticket; app builds, typechecks, lints, unit suite and E2E green; locked site-shell acceptance cases CGNZ92-C-0001..0006 pass.
