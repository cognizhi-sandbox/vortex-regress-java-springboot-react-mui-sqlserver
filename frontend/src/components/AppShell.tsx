import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router";

import { useSignIn } from "../auth/session";
import { AREAS } from "../lib/areas";
import { AreaIcon } from "./AreaIcon";
import { Footer } from "./Footer";

const RAIL_WIDTH = 240;

const NAV = [
  { to: "/", label: "Home", icon: "home", end: true },
  ...AREAS.map((a) => ({ to: a.path, label: a.navLabel, icon: a.key, end: false })),
];

function Rail({ onNavigate, onClose }: { onNavigate?: () => void; onClose?: () => void }) {
  const item = (to: string, label: string, icon: string, end: boolean) => (
    <ListItemButton
      key={to}
      component={NavLink}
      to={to}
      end={end}
      onClick={onNavigate}
      sx={{
        height: { xs: 48, md: 40 },
        fontSize: { xs: 15, md: 14 },
        borderRadius: 1,
        color: "text.primary",
        fontWeight: 500,
        "& .MuiListItemText-primary": { fontWeight: 500 },
        "&.active": {
          bgcolor: "primary.main",
          color: "primary.contrastText",
          "&:hover": { bgcolor: "primary.dark" },
        },
      }}
    >
      <ListItemIcon sx={{ minWidth: 32, color: "inherit" }}>
        <AreaIcon name={icon} />
      </ListItemIcon>
      <ListItemText primary={label} />
    </ListItemButton>
  );
  return (
    <Box
      sx={{
        width: RAIL_WIDTH,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        p: "16px 12px",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box
          component={Link}
          to="/"
          onClick={onNavigate}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            px: 1,
            pt: 0.5,
            pb: 2.5,
            fontWeight: 600,
            fontSize: "1rem",
            color: "text.primary",
            textDecoration: "none",
          }}
        >
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 1,
              bgcolor: "primary.main",
              color: "primary.contrastText",
              display: "grid",
              placeItems: "center",
            }}
          >
            <AreaIcon name="brand" />
          </Box>
          Time entries
        </Box>
        {onClose && (
          <IconButton
            aria-label="Close navigation"
            onClick={onClose}
            sx={{ borderRadius: 1, width: 48, height: 48 }}
          >
            <AreaIcon name="close" />
          </IconButton>
        )}
      </Box>
      <Typography
        sx={{
          color: "text.secondary",
          px: 1.5,
          pt: 1.5,
          pb: 1,
          fontSize: 12,
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
        }}
      >
        Workspace
      </Typography>
      <List
        component="nav"
        aria-label="Primary"
        disablePadding
        sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}
      >
        {NAV.map((n) => item(n.to, n.label, n.icon, n.end))}
      </List>
      <Box sx={{ mt: "auto", borderTop: 1, borderColor: "divider", pt: 1.5 }}>
        <List component="div" disablePadding>
          {item("/account", "Account", "account", false)}
        </List>
      </Box>
    </Box>
  );
}

/** The frame every page sits in: left rail, header, the page, and the footer. */
export function AppShell() {
  const signIn = useSignIn();
  const theme = useTheme();
  const wide = useMediaQuery(theme.breakpoints.up("md"), { defaultMatches: true });
  const [open, setOpen] = useState(false);
  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {wide ? (
        <Drawer
          variant="permanent"
          sx={{
            width: RAIL_WIDTH,
            flex: "none",
            "& .MuiDrawer-paper": { width: RAIL_WIDTH, borderRight: 1, borderColor: "divider" },
          }}
        >
          <Rail />
        </Drawer>
      ) : (
        <Drawer open={open} onClose={() => setOpen(false)}>
          <Rail onNavigate={() => setOpen(false)} onClose={() => setOpen(false)} />
        </Drawer>
      )}
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <AppBar
          position="static"
          color="inherit"
          elevation={0}
          sx={{ bgcolor: "background.paper", borderBottom: 1, borderColor: "divider" }}
        >
          <Toolbar sx={{ gap: 1.5, minHeight: { xs: 55, sm: 55 } }}>
            {!wide && (
              <>
                <IconButton
                  edge="start"
                  aria-label="Open navigation"
                  onClick={() => setOpen(true)}
                  sx={{ borderRadius: 1, width: 48, height: 48, color: "text.primary" }}
                >
                  <AreaIcon name="menu" />
                </IconButton>
                <Box
                  component={Link}
                  to="/"
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    fontWeight: 600,
                    fontSize: "1rem",
                    color: "text.primary",
                    textDecoration: "none",
                  }}
                >
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: 1,
                      bgcolor: "primary.main",
                      color: "primary.contrastText",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <AreaIcon name="brand" />
                  </Box>
                  Time entries
                </Box>
              </>
            )}
            <Box sx={{ ml: "auto", display: "flex", alignItems: "center", gap: 1.5 }}>
              {signIn.enabled && signIn.isSignedIn && (
                <Button onClick={signIn.signOut}>Sign out</Button>
              )}
              {signIn.enabled && !signIn.isSignedIn && !signIn.isLoading && (
                <Button variant="contained" onClick={signIn.signIn}>
                  Sign in
                </Button>
              )}
            </Box>
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ flex: 1, p: { xs: 2, md: 3 }, width: "100%", maxWidth: 1152 }}>
          <Outlet />
        </Box>
        <Footer />
      </Box>
    </Box>
  );
}
