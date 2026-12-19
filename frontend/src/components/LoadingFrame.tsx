import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import Skeleton from "@mui/material/Skeleton";

const ROW_WIDTHS = [420, 300, 520, 360, 460, 240, 400];

/** What a page shows while its data is on the way: a status line and a table-shaped skeleton. */
export function LoadingFrame() {
  return (
    <>
      <Box
        role="status"
        aria-live="polite"
        sx={{ display: "flex", alignItems: "center", gap: 1.25, color: "text.secondary", mb: 2 }}
      >
        <CircularProgress size={18} />
        Loading…
      </Box>
      <Card variant="outlined" aria-hidden="true" sx={{ overflow: "hidden" }}>
        <Box
          sx={{
            height: 40,
            bgcolor: "background.default",
            display: "flex",
            alignItems: "center",
            gap: 2,
            px: 2,
          }}
        >
          {[60, 40, 80].map((w) => (
            <Skeleton key={w} variant="rounded" width={w} height={10} />
          ))}
        </Box>
        {ROW_WIDTHS.map((w) => (
          <Box
            key={w}
            sx={{
              height: 40,
              display: "flex",
              alignItems: "center",
              gap: 2,
              px: 2,
              borderTop: 1,
              borderColor: "divider",
            }}
          >
            <Skeleton variant="rounded" width={90} height={10} />
            <Skeleton variant="rounded" width={40} height={10} />
            <Skeleton variant="rounded" width="100%" height={10} sx={{ flex: 1, maxWidth: w }} />
          </Box>
        ))}
      </Card>
    </>
  );
}
