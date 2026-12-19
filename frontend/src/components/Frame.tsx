import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

/** The card the empty and error frames share: round icon, title, message, actions. */
export function Frame({
  role,
  tone,
  icon,
  title,
  message,
  badge,
  children,
}: {
  role: "status" | "alert";
  tone: "primary" | "error" | "warning";
  icon: ReactNode;
  title: string;
  message: string;
  badge?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Card
      variant="outlined"
      role={role}
      sx={{
        flex: 1,
        mb: 3,
        display: "grid",
        placeItems: "center",
        textAlign: "center",
        px: 3,
        py: 6,
      }}
    >
      <Box>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            mx: "auto",
            mb: 2,
            bgcolor: `${tone}.light`,
            color: `${tone}.main`,
            "& svg": { fontSize: 26 },
          }}
        >
          {icon}
        </Box>
        {badge}
        <Typography variant="h2" sx={{ fontSize: 18, mb: 0.75 }}>
          {title}
        </Typography>
        <Typography
          sx={{
            color: "text.secondary",
            maxWidth: 420,
            mx: "auto",
            mb: 2.5,
            lineHeight: 1.5,
            fontSize: 14,
          }}
        >
          {message}
        </Typography>
        {children}
      </Box>
    </Card>
  );
}
