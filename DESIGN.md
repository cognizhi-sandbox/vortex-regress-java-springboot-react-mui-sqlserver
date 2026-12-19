# Design

The frontend uses MUI for every component. Its look comes from one file, `design/tokens.mui.json`:
the palette, type and shape that `frontend/src/theme.ts` turns into the MUI theme. A design system
changes the look by replacing that file, not the components.

- Never write a colour, a font size or a radius in a component: use the theme (`color="primary"`,
  `variant="h2"`, `sx={{ borderRadius: 1 }}`).
- Lists of records use MUI X Data Grid; charts use MUI X Charts.
- Forms use React Hook Form with a Zod schema.

## Page shell

Every page renders inside one shell (`frontend/src/components/AppShell.tsx`): a header, a 240px left
navigation rail listing each primary area with the current one highlighted and a "Home" link to the
landing page, the content area, and a footer. A page opens with a title, a one-line description and
its main action on the right. Empty, error (with "Try again") and loading states use the shared
frames in `frontend/src/components/`, never a page's own. Brand colour is for actions and selection only.
