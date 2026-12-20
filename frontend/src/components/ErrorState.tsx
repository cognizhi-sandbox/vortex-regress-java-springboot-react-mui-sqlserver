import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { Link, useInRouterContext } from "react-router";

import { AreaIcon } from "./AreaIcon";
import { StateFrame } from "./StateFrame";

/** The frame for a page that failed to load: what went wrong and a way to try again. */
export function ErrorState({
  title = "We couldn't load this page",
  message,
  onRetry,
  requestId,
}: {
  title?: string;
  message: string;
  onRetry: () => void;
  /** The request identifier the API answered with, for the user to pass on. */
  requestId?: string;
}) {
  const inRouter = useInRouterContext();
  return (
    <StateFrame
      testId="error-frame"
      icon="warning"
      tone="error"
      role="alert"
      title={title}
      message={message}
      badge={
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.75,
            height: 22,
            px: 1.25,
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 600,
            bgcolor: "error.light",
            color: "error.dark",
            "&::before": {
              content: '""',
              width: 6,
              height: 6,
              borderRadius: "50%",
              bgcolor: "currentColor",
            },
          }}
        >
          Couldn't load
        </Box>
      }
    >
      <Button variant="contained" onClick={onRetry} startIcon={<AreaIcon name="refresh" />}>
        Try again
      </Button>
      {inRouter && (
        <Button component={Link} to="/" sx={{ color: "text.secondary", px: 2 }}>
          Go to Home
        </Button>
      )}
      {requestId && (
        <Typography
          component="p"
          sx={{ width: "100%", fontSize: 12, color: "text.secondary", mt: 1 }}
        >
          If it keeps happening, give your Admin this reference:
          <br />
          <Box
            component="span"
            sx={{
              fontFamily: "ui-monospace, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace",
              color: "text.primary",
              wordBreak: "break-all",
            }}
          >
            {requestId}
          </Box>
        </Typography>
      )}
    </StateFrame>
  );
}
