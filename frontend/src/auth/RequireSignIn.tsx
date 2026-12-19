import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { AlertIcon, ClockIcon } from "../components/icons";
import { useSignIn } from "./session";

const here = () => `${window.location.pathname}${window.location.search}`;
const LAST_REDIRECT = "signin.lastRedirect";
const LOOP_WINDOW_MS = 10_000;
const LOOP_MESSAGE = "the sign-in did not give a session the server accepts.";

function MicrosoftSquares() {
  return (
    <Box
      aria-hidden="true"
      sx={{
        display: "grid",
        gridTemplateColumns: "8px 8px",
        gap: "2px",
        "& i": { width: 8, height: 8, bgcolor: "#fff", opacity: 0.95 },
      }}
    >
      <i />
      <i />
      <i />
      <i />
    </Box>
  );
}

/** The sign-in screen: shown while the visitor is sent to the provider, and after a failed try. */
function SignInScreen({
  error,
  busy,
  onTry,
}: {
  error: string | null;
  busy: boolean;
  onTry: () => void;
}) {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: { xs: "flex-start", md: "center" },
        px: { xs: 2.5, md: 2 },
        pt: { xs: 6, md: 4 },
        pb: { xs: 3, md: 4 },
        bgcolor: "background.default",
      }}
    >
      <Box
        sx={{
          width: { xs: "100%", md: 400 },
          maxWidth: "100%",
          bgcolor: "background.paper",
          border: 1,
          borderColor: "divider",
          borderRadius: 2,
          p: { xs: 3, md: 4 },
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: "10px",
            bgcolor: "primary.main",
            color: "primary.contrastText",
            display: "grid",
            placeItems: "center",
            mb: 2.5,
          }}
        >
          <ClockIcon sx={{ fontSize: 22 }} />
        </Box>
        <Typography
          variant="h1"
          sx={{ fontSize: { xs: 26, md: 24 }, lineHeight: "normal", fontWeight: 600, mb: 0.75 }}
        >
          {error === null ? "Time entries" : "Sign-in didn't finish"}
        </Typography>
        <Typography sx={{ color: "text.secondary", mb: 3, lineHeight: 1.5 }}>
          {error === null
            ? "Sign in to record and review your hours."
            : "You're not signed in yet. Try again, and use your work account."}
        </Typography>
        {error !== null && (
          <Alert
            severity="error"
            icon={<AlertIcon />}
            sx={{ mb: 2.5, bgcolor: "error.light", color: "error.dark" }}
          >
            <b>Sign-in failed:</b> {error}
          </Alert>
        )}
        <Button
          variant="contained"
          fullWidth
          disabled={busy}
          onClick={onTry}
          startIcon={busy ? undefined : <MicrosoftSquares />}
          sx={{ height: 44, fontSize: 15, fontWeight: 600, gap: 0.5 }}
        >
          {busy
            ? "Opening Microsoft sign-in…"
            : error === null
              ? "Sign in with Microsoft"
              : "Try again"}
        </Button>
        <Typography
          sx={{
            mt: 2.5,
            pt: 2,
            borderTop: 1,
            borderColor: "divider",
            fontSize: 12,
            color: "text.secondary",
            lineHeight: 1.5,
          }}
        >
          You sign in with your organisation's Microsoft account. Your role — Admin or Reader —
          comes from that account; ask your administrator if it's wrong.
        </Typography>
      </Box>
      <Box sx={{ mt: 2, fontSize: 12, color: "text.secondary" }}>Time entries</Box>
    </Box>
  );
}

/**
 * Shows its children to a signed-in user. A visitor with no session is sent to the provider at
 * once, before any content; a failed sign-in stops on a screen with Try again. With no provider
 * configured the page shows: the API refuses every call without a token either way.
 */
export function RequireSignIn({ children }: { children: ReactNode }) {
  const signIn = useSignIn();
  const redirected = useRef(false);
  // Two redirects within seconds, with no session between, mean the provider's session does not
  // satisfy the API: stop on the failure screen rather than loop between the two. Decided once,
  // when the guard first shows, from the stamp the previous redirect left.
  const [looping] = useState(() => {
    const [at = "0", ...page] = (sessionStorage.getItem(LAST_REDIRECT) ?? "").split(" ");
    return Date.now() - Number(at) < LOOP_WINDOW_MS && page.join(" ") === here();
  });
  const needsRedirect =
    signIn.enabled && !signIn.isLoading && !signIn.isSignedIn && signIn.error === null && !looping;
  const { signIn: go, isSignedIn } = signIn;
  useEffect(() => {
    if (!isSignedIn) return;
    // A later 401 ends the session: the next visit to the provider is allowed again.
    redirected.current = false;
    sessionStorage.removeItem(LAST_REDIRECT);
  }, [isSignedIn]);
  useEffect(() => {
    if (!needsRedirect || redirected.current) return;
    redirected.current = true;
    sessionStorage.setItem(LAST_REDIRECT, `${String(Date.now())} ${here()}`);
    go();
  }, [needsRedirect, go]);

  if (!signIn.enabled) return children;
  const error =
    signIn.error ?? (looping && !signIn.isLoading && !signIn.isSignedIn ? LOOP_MESSAGE : null);
  if (error !== null) {
    return (
      <SignInScreen
        error={error}
        busy={false}
        onTry={() => {
          sessionStorage.removeItem(LAST_REDIRECT);
          signIn.signIn();
        }}
      />
    );
  }
  if (!signIn.isSignedIn) return <SignInScreen error={null} busy onTry={signIn.signIn} />;
  return children;
}
