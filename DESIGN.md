# Design

The frontend uses MUI for every component. Its look comes from one file, `design/tokens.mui.json`:
the palette, type and shape that `frontend/src/theme.ts` turns into the MUI theme. A design system
changes the look by replacing that file, not the components.

- Never write a colour, a font size or a radius in a component: use the theme (`color="primary"`,
  `variant="h2"`, `sx={{ borderRadius: 1 }}`).
- Lists of records use MUI X Data Grid; charts use MUI X Charts.
- Forms use React Hook Form with a Zod schema.

## Shell

Every page renders inside one shell (`frontend/src/components/AppShell.tsx`), following
`design/DESIGN-GUIDE.md`:

- A 240px left navigation rail lists the product name (links to the landing page) and one entry per
  primary area, then Account. The current entry is highlighted. Below the `md` breakpoint it becomes
  a drawer opened from a menu button. Sign in and Sign out stay in the shell.
- A page opens with a title, a one-line description and its main action at the right.
- A footer closes every page.
- Shared state frames, reused by every page: empty (says what is missing and what to do next), error
  (says what failed, with a Retry button) and loading (a spinner with an accessible label).
- A primary area is added by one entry in the shared area list, never a second menu.
