import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";

/** The frame for a page that is still loading. */
export function LoadingState({ label = "Loading" }: { label?: string }) {
  return (
    <Box data-testid="loading-frame" sx={{ display: "flex", justifyContent: "center", p: 6 }}>
      <CircularProgress aria-label={label} />
    </Box>
  );
}
