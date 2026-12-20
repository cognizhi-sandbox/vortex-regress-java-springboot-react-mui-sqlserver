import type { RouteObject } from "react-router";

import { AppShell } from "./components/AppShell";
import { AREAS } from "./lib/areas";
import { AccountPage } from "./pages/AccountPage";
import { LandingPage } from "./pages/LandingPage";
import { PlaceholderPage } from "./pages/PlaceholderPage";

/** Every page, inside the one shell. A later capability replaces an area's element at its path. */
export const appRoutes: RouteObject[] = [
  {
    element: <AppShell />,
    children: [
      { path: "/", element: <LandingPage /> },
      ...AREAS.map((area) => ({ path: area.path, element: <PlaceholderPage area={area} /> })),
      { path: "/account", element: <AccountPage /> },
    ],
  },
];
