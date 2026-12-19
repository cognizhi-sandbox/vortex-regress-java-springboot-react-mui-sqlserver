import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

/** The title of a page, a one-line description and, on the right, its main action. */
export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        alignItems: { xs: "stretch", md: "flex-end" },
        gap: { xs: 1.5, md: 2 },
        mb: { xs: 2, md: 3 },
      }}
    >
      <Box sx={{ flex: 1 }}>
        <Typography variant="h1" sx={{ fontSize: { xs: 22, md: 24 }, mb: 0.5 }}>
          {title}
        </Typography>
        {description && (
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {description}
          </Typography>
        )}
      </Box>
      {action}
    </Box>
  );
}
