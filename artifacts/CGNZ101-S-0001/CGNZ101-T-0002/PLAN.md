# PLAN — CGNZ101-T-0002 Landing page and shared site shell

Change: `cgnz101-i-0001-bootstrap-landing-page-an` (read its design.md and spec first). Service: `frontend/` only.
Stack: React 19, React Router, TanStack Query, MUI (theme via `frontend/src/theme.ts`). System design component: React.

## Codebase findings
- `frontend/src/App.tsx`: `createBrowserRouter` with `AppShell` layout and children `/` (HomePage), `/account` (AccountPage); providers Theme, SignIn, QueryClient.
- `components/AppShell.tsx`: MUI AppBar top bar (Home, Account, Sign in/out), `<Outlet/>` in `main`, no footer. `AppShell.test.tsx` tests sign-in buttons.
- `pages/HomePage.tsx`: "Hello, world" plus a sample user from `fetchUser(1)`; `HomePage.test.tsx` covers it.
- `e2e/home.spec.ts`: asserts "Hello, world" and "Ada Lovelace" on `/`, plus `/api/users/1`. CI already runs on `vortex/**` pushes and PRs (`.github/workflows/ci.yml`), so no CI phase is owed.
- `design/DESIGN-GUIDE.md`: 240px left rail, page opens with title + one-line description + primary action at right, cards 1px border / 8px radius, empty states say what to do next.

## Spec discrepancies
- D1: tasks 3.1/3.2 and design.md say "keep the template's header and navigation", but the brief and mockups require a left rail replacing the top bar (the design guide beats the template shell). Build the rail; keep the sign-in/out controls and Account entry. Spec scenarios are unaffected.
- D2: task 1.2 says add a smoke test "if the template has none"; the template has `e2e/home.spec.ts` asserting the removed Hello-world content. Update it to the landing page (do not add a second one).

## Steps
1. Boilerplate (tasks 1.x): no tooling change. Rewrite `e2e/home.spec.ts` first test to open `/` and expect the landing heading, both area cards and the rail; keep the `/api/users/1` test untouched.
2. Shell (3.x): rewrite `AppShell` as left rail (permanent drawer ≥ md, temporary drawer with menu button below md, per mobile mockups): product name linking `/`, entries Record a time entry (`/record-time-entry`), Review entries (`/review-entries`), Account (`/account`); active item highlighted via `NavLink`; Sign in/Sign out kept. Add `PageHeader` (title, one-line description, `action` slot at right) and a `Footer` rendered in the shell on every page.
3. Placeholder routes: `/record-time-entry` and `/review-entries` render a "Nothing here yet" page (shared empty frame inside the shell). Later capabilities replace the element at the same path and keep the nav entry.
4. Frames (4.x): `EmptyState` (title, message, optional next-step action), `ErrorState` (title, message, Retry button calling `onRetry`), `LoadingState` (CircularProgress with `aria-label`). Under `frontend/src/components/`.
5. Landing (2.x): `LandingPage` at `/` replaces `HomePage` (delete HomePage and its test): product name, short description, one card per area with its text ("Log the hours you worked on a date." / "See your entries and daily hours.") linking to the area. Share the area list (key, label, path, description) in one constant used by rail and landing.
6. Tests (Vitest + Testing Library, one per case): C-0001 root route shows landing with links to all areas (router test); C-0002 LandingPage renders a link per area; C-0003 rail with landing link on several routes; C-0004 content inside header/nav/footer landmarks; C-0005 EmptyState; C-0006 ErrorState Retry fires and re-requests. Update `AppShell.test.tsx`. Use theme only; no raw colours.

## Design reference
Exports under `artifacts/CGNZ101-S-0001/design/` (see MANIFEST.md); render the route beside each:
- mockup-landing-page.html (1440) / -mobile (390): route `/`, default.
- mockup-site-shell.html (1440) / -mobile (390): any page, e.g. `/account`, default; rail, header, footer.
- mockup-empty-state.html / -mobile: `/record-time-entry` (placeholder), empty state.
- mockup-error-state.html / -mobile: a page whose query fails, error state with Retry.

## File ownership
Create/modify: `frontend/src/App.tsx`, `frontend/src/components/{AppShell,PageHeader,Footer,EmptyState,ErrorState,LoadingState}.tsx` (+ tests), `frontend/src/lib/areas.ts`, `frontend/src/pages/{LandingPage,PlaceholderPage}.tsx` (+ tests), delete `frontend/src/pages/HomePage.tsx` and its test, `e2e/home.spec.ts`. No backend, dependency or CI change.

## Interface contracts (fixed for later capabilities)
- `PageHeader({title: string; description: string; action?: ReactNode})`
- `EmptyState({title: string; message: string; action?: ReactNode})`
- `ErrorState({title?: string; message: string; onRetry: () => void})`
- `LoadingState({label?: string})`
- `AREAS: {key,label,path,description}[]` in `lib/areas.ts`; later capabilities add no second menu.

## Definition of Done
AC-1..AC-5 of the ticket; the six linked test cases pass; the app builds and the full gate (including E2E) is green.
