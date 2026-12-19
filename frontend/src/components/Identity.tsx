import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import { useQuery } from "@tanstack/react-query";

import { fetchMe } from "../lib/api";

/** Who is signed in and with which role, as the API sees them (the header shows it). */
export function Identity() {
  const me = useQuery({ queryKey: ["me"], queryFn: fetchMe });
  if (!me.data) return null;
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
      <Box
        component="span"
        sx={{
          fontSize: 13,
          fontWeight: 600,
          display: { xs: "none", md: "inline" },
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {me.data.name}
      </Box>
      {me.data.roles.map((role) => (
        <Chip
          key={role}
          label={role}
          size="small"
          sx={{ bgcolor: "secondary.light", color: "secondary.dark", fontWeight: 600 }}
        />
      ))}
    </Box>
  );
}
