import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";

import { Frame } from "./Frame";
import { AlertIcon, RetryIcon } from "./icons";

/** What a page shows when its data cannot be loaded, with a way to try again. */
export function ErrorFrame({
  onRetry,
  requestId,
  title = "We couldn't load this page",
  message = "Something went wrong on our side. Your saved entries are safe. Try again in a moment.",
}: {
  onRetry: () => void;
  /** The request identifier of the failed call, when the API sent one. */
  requestId?: string;
  title?: string;
  message?: string;
}) {
  return (
    <Frame
      role="alert"
      tone="error"
      icon={<AlertIcon />}
      title={title}
      message={message}
      badge={
        <Chip
          label="Couldn't load"
          size="small"
          sx={{ bgcolor: "error.light", color: "error.dark", fontWeight: 600, mb: 1.5, height: 22 }}
        />
      }
    >
      <Box sx={{ display: "flex", gap: 1, justifyContent: "center", flexWrap: "wrap" }}>
        <Button
          variant="contained"
          startIcon={<RetryIcon />}
          onClick={onRetry}
          sx={{ flex: { xs: 1, md: "none" } }}
        >
          Try again
        </Button>
        <Button
          variant="outlined"
          color="inherit"
          href={import.meta.env.BASE_URL}
          sx={{ flex: { xs: 1, md: "none" } }}
        >
          Go to Home
        </Button>
      </Box>
      {requestId && (
        <Typography sx={{ mt: 2.5, fontSize: 12, color: "text.secondary" }}>
          Request ID{" "}
          <Box
            component="span"
            sx={{
              fontFamily: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
              bgcolor: "background.default",
              border: 1,
              borderColor: "divider",
              borderRadius: 0.5,
              px: 0.75,
              py: 0.25,
            }}
          >
            {requestId}
          </Box>
        </Typography>
      )}
    </Frame>
  );
}
