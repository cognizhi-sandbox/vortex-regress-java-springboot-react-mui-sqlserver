import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

/** The top of every page: its title, a one-line description and a primary action at the right. */
export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        alignItems: "flex-start",
        gap: { xs: 1.5, md: 2 },
        mb: { xs: 2.5, md: 3 },
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="h1"
          sx={{ fontSize: { xs: "1.375rem", md: "1.5rem" }, lineHeight: 1.3 }}
        >
          {title}
        </Typography>
        <Typography sx={{ color: "text.secondary", mt: 0.5 }}>{description}</Typography>
      </Box>
      {action && (
        <Box
          sx={{
            ml: { md: "auto" },
            width: { xs: "100%", md: "auto" },
            display: "flex",
            gap: 1,
            "& .MuiButton-root": { flex: { xs: 1, md: "none" }, height: { xs: 48, md: 36 } },
          }}
        >
          {action}
        </Box>
      )}
    </Box>
  );
}
