import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider } from "react-router";

import { RequireSignIn } from "./auth/RequireSignIn";
import { SignInProvider } from "./auth/session";
import { AppShell } from "./components/AppShell";
import { retryUnlessRefused, type AuthConfig } from "./lib/api";
import { AccountPage } from "./pages/AccountPage";
import { EveryonesEntriesPage } from "./pages/EveryonesEntriesPage";
import { HomePage } from "./pages/HomePage";
import { RecordPage } from "./pages/RecordPage";
import { ReviewPage } from "./pages/ReviewPage";
import { theme } from "./theme";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: retryUnlessRefused } },
});

const router = createBrowserRouter(
  [
    {
      element: (
        <RequireSignIn>
          <AppShell />
        </RequireSignIn>
      ),
      children: [
        { path: "/", element: <HomePage /> },
        { path: "/record", element: <RecordPage /> },
        { path: "/review", element: <ReviewPage /> },
        { path: "/review/all", element: <EveryonesEntriesPage /> },
        { path: "/account", element: <AccountPage /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);

export function App({ signIn }: { signIn: AuthConfig }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SignInProvider config={signIn}>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </SignInProvider>
    </ThemeProvider>
  );
}
