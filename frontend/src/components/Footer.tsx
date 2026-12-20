import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

import { useSignIn } from "../auth/session";

/** The footer on every page. */
export function Footer() {
  const signIn = useSignIn();
  return (
    <Box
      component="footer"
      sx={{
        borderTop: 1,
        borderColor: "divider",
        bgcolor: "background.paper",
        px: 3,
        py: 2,
        display: "flex",
        flexWrap: "wrap",
        gap: 2,
        alignItems: "center",
      }}
    >
      <Typography variant="caption" color="text.secondary">
        Time entries
      </Typography>
      {signIn.enabled && (
        <Typography variant="caption" color="text.secondary">
          Signed in with Microsoft Entra ID
        </Typography>
      )}
      <Typography variant="caption" color="text.secondary" sx={{ ml: "auto" }}>
        Need help? Ask your Time entries Admin.
      </Typography>
    </Box>
  );
}
