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
        px: { xs: 2, md: 3 },
        py: 2,
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        gap: { xs: 0.5, md: 2 },
        alignItems: { xs: "flex-start", md: "center" },
      }}
    >
      <Box sx={{ display: "flex", gap: { md: 2 } }}>
        <Typography variant="caption" sx={{ color: "text.secondary" }}>
          Time entries
        </Typography>
        {signIn.enabled && (
          <>
            <Typography
              variant="caption"
              sx={{ color: "text.secondary", display: { md: "none" }, mx: 0.5 }}
            >
              ·
            </Typography>
            <Typography variant="caption" sx={{ color: "text.secondary" }}>
              Signed in with Microsoft Entra ID
            </Typography>
          </>
        )}
      </Box>
      <Typography variant="caption" sx={{ color: "text.secondary", ml: { md: "auto" } }}>
        Need help? Ask your Time entries Admin.
      </Typography>
    </Box>
  );
}
