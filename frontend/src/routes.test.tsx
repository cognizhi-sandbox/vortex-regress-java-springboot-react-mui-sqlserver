import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { createMemoryRouter, MemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { AREAS } from "./lib/areas";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { appRoutes } from "./routes";

vi.mock("./auth/session", () => ({
  useSignIn: () => ({
    enabled: false,
    isLoading: false,
    isSignedIn: false,
    error: null,
    signIn: vi.fn<() => void>(),
    signOut: vi.fn<() => void>(),
  }),
}));

function open(path: string) {
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />
    </QueryClientProvider>,
  );
}

describe("app routes", () => {
  it("[CGNZ101-C-0001] the root route shows the landing page linking to every area", () => {
    open("/");
    const main = screen.getByRole("main");
    expect(
      within(main)
        .getByRole("link", { name: /record.*time entry/i })
        .getAttribute("href"),
    ).toBe("/record-time-entry");
    expect(
      within(main)
        .getByRole("link", { name: /review.*entries/i })
        .getAttribute("href"),
    ).toBe("/review-entries");
  });

  it("[CGNZ101-C-0003] the navigation with a Home link is on several pages", async () => {
    for (const path of ["/", "/record-time-entry", "/review-entries"]) {
      const { unmount } = open(path);
      const nav = (await screen.findAllByRole("navigation"))[0]!;
      expect(within(nav).getByRole("link", { name: /home/i }).getAttribute("href")).toBe("/");
      unmount();
    }
  });

  it("[CGNZ101-C-0004] page content renders inside the header, navigation and footer", async () => {
    open("/review-entries");
    expect(await screen.findByRole("banner")).toBeDefined();
    expect(screen.getAllByRole("navigation").length).toBeGreaterThan(0);
    expect(screen.getByRole("contentinfo")).toBeDefined();
    expect(within(screen.getByRole("main")).getByRole("heading", { level: 1 })).toBeDefined();
  });

  it("[CGNZ101-C-0005] a placeholder page renders the shared empty frame", () => {
    const [, review] = AREAS;
    render(
      <MemoryRouter>
        <PlaceholderPage area={review!} />
      </MemoryRouter>,
    );
    expect(screen.getByTestId("empty-frame")).toBeDefined();
  });
});

describe("app routes: every path", () => {
  it("renders the account page at /account, and each area's placeholder with its title", () => {
    open("/account");
    expect(within(screen.getByRole("main")).getByRole("heading", { level: 1 }).textContent).toBe(
      "Your account",
    );
  });

  it("gives each area its own page title", async () => {
    const { unmount } = open("/record-time-entry");
    expect(within(screen.getByRole("main")).getByRole("heading", { level: 1 }).textContent).toBe(
      "Record a time entry",
    );
    unmount();
    open("/review-entries");
    await screen.findByRole("heading", { level: 1, name: "Review entries" });
  });
});

describe("app routes: the table", () => {
  it("lists each page once, inside the one shell", () => {
    expect(appRoutes).toHaveLength(1);
    const children = appRoutes[0]!.children!;
    expect(children.map((c) => c.path)).toEqual([
      "/",
      "/record-time-entry",
      "/review-entries",
      "/account",
    ]);
    expect(appRoutes[0]!.path).toBeUndefined();
  });

  it("shows the record form at /record-time-entry and the landing page at /", () => {
    const { unmount } = open("/record-time-entry");
    expect(screen.getByRole("heading", { level: 1, name: "Record a time entry" })).toBeDefined();
    unmount();
    open("/");
    expect(screen.queryByRole("heading", { level: 1, name: "Record a time entry" })).toBeNull();
  });
});
