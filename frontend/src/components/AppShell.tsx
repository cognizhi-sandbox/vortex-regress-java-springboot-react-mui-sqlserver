import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";
import { useState } from "react";
import { Link as RouterLink, NavLink, Outlet, useLocation } from "react-router";

import { useSignIn } from "../auth/session";
import { AREAS } from "./areas";
import { Identity } from "./Identity";
import {
  ChartIcon,
  CloseIcon,
  ClockIcon,
  HomeIcon,
  MenuIcon,
  ShieldIcon,
  SignOutIcon,
} from "./icons";

const RAIL_WIDTH = 240;
const APP_NAME = "Time entries";

const WORKSPACE = [
  { label: "Home", to: "/", Icon: HomeIcon },
  { label: AREAS[0].label, to: AREAS[0].to, Icon: ClockIcon },
  { label: AREAS[1].label, to: AREAS[1].to, Icon: ChartIcon },
];
const ACCOUNT = [{ label: "Account", to: "/account", Icon: ShieldIcon }];

function Group({
  title,
  items,
  onGo,
}: {
  title: string;
  items: typeof WORKSPACE;
  onGo?: () => void;
}) {
  return (
    <Box sx={{ px: 1.5, pt: 2, pb: 0.5 }}>
      <Typography sx={{ fontSize: 12, fontWeight: 600, color: "text.secondary", px: 1, pb: 0.75 }}>
        {title}
      </Typography>
      {items.map(({ label, to, Icon }) => (
        <Box
          key={to}
          component={NavLink}
          to={to}
          end={to === "/"}
          onClick={onGo}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            height: { xs: 48, md: 36 },
            px: 1.25,
            mb: 0.25,
            borderRadius: 1,
            color: "text.primary",
            textDecoration: "none",
            fontWeight: 500,
            fontSize: { xs: 15, md: 14 },
            "& svg": { fontSize: 18, color: "text.secondary" },
            "&:hover": { bgcolor: "background.default" },
            "&.active": {
              bgcolor: "primary.light",
              color: "primary.dark",
              fontWeight: 600,
              "& svg": { color: "primary.main" },
            },
          }}
        >
          <Icon />
          <span>{label}</span>
        </Box>
      ))}
    </Box>
  );
}

/** The navigation: the app's name, then every primary area, always with a link back to Home. */
function Navigation({ onGo }: { onGo?: () => void }) {
  return (
    <Box
      component="nav"
      aria-label="Global"
      sx={{ width: RAIL_WIDTH, flex: "none", display: "flex", flexDirection: "column" }}
    >
      <Box
        component={RouterLink}
        to="/"
        onClick={onGo}
        sx={{
          height: 56,
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          px: 2,
          borderBottom: 1,
          borderColor: "divider",
          fontWeight: 600,
          fontSize: 15,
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
          <ClockIcon sx={{ fontSize: 16 }} />
        </Box>
        {APP_NAME}
      </Box>
      <Group title="Workspace" items={WORKSPACE} onGo={onGo} />
      <Group title="Account" items={ACCOUNT} onGo={onGo} />
    </Box>
  );
}

function pageName(pathname: string): string {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  if (path === "/account") return "Account";
  if (path === "/review/all") return "Everyone's entries";
  return AREAS.find((a) => a.to === path)?.label ?? "Home";
}

function Crumbs({ pathname }: { pathname: string }): ReactNode {
  const name = pageName(pathname);
  return (
    <Box
      sx={{
        display: "flex",
        gap: 0.75,
        alignItems: "center",
        fontSize: { xs: 16, md: 13 },
        color: "text.secondary",
      }}
    >
      {name !== "Home" && (
        <Box component="span" sx={{ display: { xs: "none", md: "contents" } }}>
          <Box
            component={RouterLink}
            to="/"
            sx={{ color: "inherit", textDecoration: "none", "&:hover": { color: "primary.main" } }}
          >
            Home
          </Box>
          <span aria-hidden="true">/</span>
        </Box>
      )}
      <Box component="b" sx={{ color: "text.primary", fontWeight: 600 }}>
        {name}
      </Box>
    </Box>
  );
}

/** Every page sits inside it: header, left navigation, the page, and a footer. */
export function AppShell() {
  const signIn = useSignIn();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Box
        sx={{
          display: { xs: "none", md: "flex" },
          bgcolor: "background.paper",
          borderRight: 1,
          borderColor: "divider",
        }}
      >
        <Navigation />
      </Box>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        sx={{ display: { md: "none" } }}
        slotProps={{ paper: { sx: { width: 280 } } }}
      >
        <IconButton
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
          sx={{ position: "absolute", top: 4, right: 4, color: "text.secondary" }}
        >
          <CloseIcon />
        </IconButton>
        <Navigation onGo={() => setOpen(false)} />
      </Drawer>
      <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <Box
          component="header"
          sx={{
            height: 56,
            flex: "none",
            bgcolor: "background.paper",
            borderBottom: 1,
            borderColor: "divider",
            display: "flex",
            alignItems: "center",
            px: { xs: 0.5, md: 3 },
            gap: 1.5,
          }}
        >
          <IconButton
            aria-label="Open navigation"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            sx={{ display: { md: "none" }, width: 48, height: 48, color: "text.primary" }}
          >
            <MenuIcon />
          </IconButton>
          <Crumbs pathname={pathname} />
          <Box sx={{ flex: 1 }} />
          {signIn.enabled && signIn.isSignedIn && <Identity />}
          {signIn.enabled && signIn.isSignedIn && (
            <Button color="primary" startIcon={<SignOutIcon />} onClick={signIn.signOut}>
              Sign out
            </Button>
          )}
          {signIn.enabled && !signIn.isSignedIn && !signIn.isLoading && (
            <Button variant="contained" onClick={signIn.signIn}>
              Sign in
            </Button>
          )}
        </Box>
        <Box
          component="main"
          sx={{ flex: 1, p: { xs: 2, md: 3 }, display: "flex", flexDirection: "column" }}
        >
          <Outlet />
        </Box>
        <Box
          component="footer"
          sx={{
            mx: { xs: 2, md: 3 },
            py: 1.5,
            borderTop: 1,
            borderColor: "divider",
            fontSize: 12,
            color: "text.secondary",
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: { xs: 0.5, md: 2 },
          }}
        >
          <span>{APP_NAME}</span>
          {signIn.enabled && signIn.isSignedIn && <span>Signed in with Microsoft Entra ID</span>}
        </Box>
      </Box>
    </Box>
  );
}
