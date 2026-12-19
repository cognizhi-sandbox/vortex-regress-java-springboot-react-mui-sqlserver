import { fireEvent, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { AppShell } from "./AppShell";

const signIn = vi.hoisted(() => ({
  state: {
    enabled: true,
    isLoading: false,
    isSignedIn: false,
    error: null as string | null,
    signIn: vi.fn<() => void>(),
    signOut: vi.fn<() => void>(),
  },
}));
vi.mock("../auth/session", () => ({ useSignIn: () => signIn.state }));

function shell(path = "/") {
  const router = createMemoryRouter(
    [
      {
        element: <AppShell />,
        children: [
          { path: "/", element: <p>Home page</p> },
          { path: "/record", element: <p>Record page</p> },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  return render(<RouterProvider router={router} />);
}

describe("AppShell", () => {
  it("[CGNZ92-C-0003][CGNZ92-C-0001] shows a global navigation with a Home link to / and every area", () => {
    shell("/record");
    const [nav] = screen.getAllByRole("navigation");
    if (!nav) throw new Error("no navigation landmark");
    const home = within(nav).getByRole("link", { name: "Home" });
    expect(home.getAttribute("href")).toBe("/");
    expect(
      within(nav).getByRole("link", { name: "Record a time entry" }).getAttribute("href"),
    ).toBe("/record");
    expect(within(nav).getByRole("link", { name: "Review entries" }).getAttribute("href")).toBe(
      "/review",
    );
    expect(within(nav).getByRole("link", { name: "Account" }).getAttribute("href")).toBe(
      "/account",
    );
    expect(
      within(nav).getByRole("link", { name: "Record a time entry" }).getAttribute("aria-current"),
    ).toBe("page");
  });

  it("[CGNZ92-C-0004] renders the page inside banner, navigation, main and footer", () => {
    shell("/record");
    const main = screen.getByRole("main");
    expect(within(main).getByText("Record page")).toBeDefined();
    expect(screen.getByRole("banner")).toBeDefined();
    expect(screen.getAllByRole("navigation").length).toBeGreaterThan(0);
    expect(screen.getByRole("contentinfo")).toBeDefined();
    const pos = (a: Node, b: Node) => a.compareDocumentPosition(b);
    expect(pos(screen.getByRole("banner"), main) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(
      pos(main, screen.getByRole("contentinfo")) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("offers the provider when there is no session", async () => {
    signIn.state = { ...signIn.state, enabled: true, isSignedIn: false, isLoading: false };
    shell();
    expect(screen.getByText("Home page")).toBeDefined();
    expect(screen.queryByRole("button", { name: "Sign out" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(signIn.state.signIn).toHaveBeenCalled();
  });

  it("offers to leave during a session", async () => {
    signIn.state = { ...signIn.state, enabled: true, isSignedIn: true };
    shell();
    expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(signIn.state.signOut).toHaveBeenCalled();
  });

  it("offers neither while the answer is read, or with no provider", () => {
    signIn.state = { ...signIn.state, enabled: true, isSignedIn: false, isLoading: true };
    const { unmount } = shell();
    expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
    unmount();
    signIn.state = { ...signIn.state, enabled: false, isLoading: false, isSignedIn: true };
    shell();
    expect(screen.queryByRole("button", { name: /Sign (in|out)/ })).toBeNull();
    expect(screen.getAllByRole("link", { name: "Account" }).length).toBeGreaterThan(0);
  });
});
