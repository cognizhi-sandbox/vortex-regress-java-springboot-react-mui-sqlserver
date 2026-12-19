import { createTheme } from "@mui/material/styles";

import tokens from "../../design/tokens.mui.json";

/**
 * The one MUI theme. Its colours, type and shape come from design/tokens.mui.json, so a design
 * system changes the look by replacing that file, not this one.
 */
export const theme = createTheme({
  palette: tokens.palette,
  typography: tokens.typography,
  shape: tokens.shape,
  components: {
    // Controls are 36px tall, and 48px on a phone, as the mockups draw them.
    MuiButton: {
      styleOverrides: {
        root: ({ theme: t }) => ({
          minHeight: 36,
          [t.breakpoints.down("md")]: { minHeight: 48 },
        }),
      },
    },
  },
});
