import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router";

import { AppShell } from "./components/AppShell";
import { AREAS } from "./lib/areas";
import { AccountPage } from "./pages/AccountPage";
import { LandingPage } from "./pages/LandingPage";
import { ReviewEntriesLoading } from "./pages/ReviewEntriesLoading";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { TimeEntryForm } from "./pages/TimeEntryForm";

// Loaded on demand: the Data Grid and the charts are large, and no other page needs them.
const ReviewEntriesPage = lazy(async () => ({
  default: (await import("./pages/ReviewEntriesPage")).ReviewEntriesPage,
}));

/** Every page, inside the one shell. A later capability replaces an area's element at its path. */
export const appRoutes: RouteObject[] = [
  {
    element: <AppShell />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/record-time-entry", element: <TimeEntryForm /> },
      {
        path: "/review-entries",
        element: (
          <Suspense fallback={<ReviewEntriesLoading />}>
            <ReviewEntriesPage />
          </Suspense>
        ),
      },
      ...AREAS.filter(
        (area) => area.path !== "/record-time-entry" && area.path !== "/review-entries",
      ).map((area) => ({
        path: area.path,
        element: <PlaceholderPage area={area} />,
      })),
      { path: "/account", element: <AccountPage /> },
    ],
  },
];
