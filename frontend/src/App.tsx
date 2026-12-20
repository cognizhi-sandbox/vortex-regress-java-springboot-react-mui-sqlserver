import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider } from "react-router";

import { SignInProvider } from "./auth/session";
import { retryUnlessRefused, type AuthConfig } from "./lib/api";
import { appRoutes } from "./routes";
import { theme } from "./theme";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: retryUnlessRefused } },
});

const router = createBrowserRouter(appRoutes, { basename: import.meta.env.BASE_URL });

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
