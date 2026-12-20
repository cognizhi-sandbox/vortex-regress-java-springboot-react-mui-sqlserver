import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

/** The frame for a page with nothing to show: what is missing and what to do next. */
export function EmptyState({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <Box
      data-testid="empty-frame"
      sx={{
        bgcolor: "background.paper",
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        p: 6,
        textAlign: "center",
      }}
    >
      <Typography variant="h2" sx={{ fontSize: "1.125rem" }} gutterBottom>
        {title}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: action ? 3 : 0 }}>
        {message}
      </Typography>
      {action}
    </Box>
  );
}
