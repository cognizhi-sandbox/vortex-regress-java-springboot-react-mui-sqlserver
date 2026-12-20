import type { RouteObject } from "react-router";

import { AppShell } from "./components/AppShell";
import { AREAS } from "./lib/areas";
import { AccountPage } from "./pages/AccountPage";
import { LandingPage } from "./pages/LandingPage";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { TimeEntryForm } from "./pages/TimeEntryForm";

/** Every page, inside the one shell. A later capability replaces an area's element at its path. */
export const appRoutes: RouteObject[] = [
  {
    element: <AppShell />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/record-time-entry", element: <TimeEntryForm /> },
      ...AREAS.filter((area) => area.path !== "/record-time-entry").map((area) => ({
        path: area.path,
        element: <PlaceholderPage area={area} />,
      })),
      { path: "/account", element: <AccountPage /> },
    ],
  },
];
