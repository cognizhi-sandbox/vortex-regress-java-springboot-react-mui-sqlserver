import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

import { AreaIcon } from "./AreaIcon";

/** The card the empty and error states share: an icon, a title, a message and the next steps. */
export function StateFrame({
  testId,
  icon,
  tone,
  title,
  message,
  badge,
  role,
  children,
}: {
  testId: string;
  icon: string;
  tone: "primary" | "error";
  title: string;
  message: string;
  badge?: ReactNode;
  role?: "alert";
  children?: ReactNode;
}) {
  return (
    <Box
      component="section"
      data-testid={testId}
      role={role}
      aria-labelledby={`${testId}-title`}
      sx={{
        bgcolor: "background.paper",
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        px: 3,
        py: 6,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: 1.5,
      }}
    >
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: "50%",
          display: "grid",
          placeItems: "center",
          mb: 0.5,
          bgcolor: `${tone}.light`,
          color: `${tone}.main`,
        }}
      >
        <AreaIcon name={icon} size={28} />
      </Box>
      {badge}
      <Typography id={`${testId}-title`} variant="h2" sx={{ fontSize: 18 }}>
        {title}
      </Typography>
      <Typography sx={{ color: "text.secondary", maxWidth: 440 }}>{message}</Typography>
      {children && (
        <Box
          sx={{
            display: "flex",
            gap: 1,
            mt: 1,
            flexWrap: "wrap",
            justifyContent: "center",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "stretch", sm: "center" },
            width: { xs: "100%", sm: "auto" },
            "& .MuiButton-root": { minHeight: { xs: 48, sm: "auto" } },
          }}
        >
          {children}
        </Box>
      )}
    </Box>
  );
}
