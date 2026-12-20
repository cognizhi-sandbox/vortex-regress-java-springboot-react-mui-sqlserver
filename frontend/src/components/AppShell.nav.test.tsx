import { fireEvent, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppShell } from "./AppShell";

vi.mock("../auth/session", () => ({
  useSignIn: () => ({
    enabled: false,
    isLoading: false,
    isSignedIn: false,
    error: null,
    signIn: vi.fn<() => void>(),
    signOut: vi.fn<() => void>(),
  }),
}));

function shell(path = "/") {
  const router = createMemoryRouter(
    [
      {
        element: <AppShell />,
        children: [
          { path: "/", element: <p>Home page</p> },
          { path: "/review-entries", element: <p>Review page</p> },
          { path: "/record-time-entry", element: <p>Record page</p> },
          { path: "/account", element: <p>Account page</p> },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  return render(<RouterProvider router={router} />);
}

function narrow() {
  vi.stubGlobal("matchMedia", (query: string): MediaQueryList => {
    const noop = vi.fn<() => void>();
    return {
      matches: false,
      media: query,
      onchange: null,
      addEventListener: noop,
      removeEventListener: noop,
      addListener: noop,
      removeListener: noop,
      dispatchEvent: () => false,
    };
  });
}

afterEach(() => vi.unstubAllGlobals());

describe("AppShell navigation", () => {
  it("lists Home, each area by its rail name and Account, each with its href", () => {
    shell();
    const nav = screen.getByRole("navigation", { name: "Primary" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((l) => [l.textContent, l.getAttribute("href")])).toEqual([
      ["Home", "/"],
      ["Record entry", "/record-time-entry"],
      ["Entries", "/review-entries"],
    ]);
    expect(screen.getByRole("link", { name: "Account" }).getAttribute("href")).toBe("/account");
    expect(screen.getByRole("link", { name: /Time entries/ }).getAttribute("href")).toBe("/");
    expect(screen.getByText("Workspace")).toBeDefined();
  });

  it("highlights only the page you are on", () => {
    shell("/review-entries");
    const current = screen
      .getAllByRole("link")
      .filter((l) => l.getAttribute("aria-current") === "page");
    expect(current.map((l) => l.textContent)).toEqual(["Entries"]);
  });

  it("highlights Home only on the landing page, and Account on its own page", () => {
    const { unmount } = shell("/");
    expect(
      screen.getAllByRole("link").filter((l) => l.getAttribute("aria-current") === "page").length,
    ).toBe(1);
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe("page");
    unmount();
    shell("/account");
    expect(screen.getByRole("link", { name: "Account" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBeNull();
  });

  it("has a permanent rail and no menu button on a wide screen", () => {
    shell();
    expect(screen.queryByRole("button", { name: "Open navigation" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Close navigation" })).toBeNull();
  });

  it("on a narrow screen opens the rail from the menu button and closes it with Close", async () => {
    narrow();
    shell();
    expect(screen.queryByRole("navigation", { name: "Primary" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Close navigation" }));
    await vi.waitFor(() =>
      expect(screen.queryByRole("navigation", { name: "Primary" })).toBeNull(),
    );
  });

  it("on a narrow screen follows a rail link and closes the rail", async () => {
    narrow();
    shell();
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    fireEvent.click(screen.getByRole("link", { name: "Entries" }));
    expect(screen.getByText("Review page")).toBeDefined();
    await vi.waitFor(() =>
      expect(screen.queryByRole("navigation", { name: "Primary" })).toBeNull(),
    );
  });

  it("on a narrow screen the bar's product name links home", () => {
    narrow();
    shell("/review-entries");
    const brand = screen.getByRole("link", { name: /Time entries/ });
    expect(brand.getAttribute("href")).toBe("/");
    fireEvent.click(brand);
    expect(screen.getByText("Home page")).toBeDefined();
  });

  it("renders the page in main, and the footer", () => {
    shell();
    expect(within(screen.getByRole("main")).getByText("Home page")).toBeDefined();
    expect(screen.getByRole("contentinfo")).toBeDefined();
  });
});
