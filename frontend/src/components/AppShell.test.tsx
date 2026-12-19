import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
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
          { path: "/review", element: <p>Review page</p> },
          { path: "/account", element: <p>Account page</p> },
          { path: "/elsewhere", element: <p>Elsewhere page</p> },
        ],
      },
    ],
    { initialEntries: [path] },
  );
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ subject: "u", name: "Ada Lovelace", roles: ["Reader"] })),
  );
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

function firstNav(): HTMLElement {
  const nav = screen.getAllByRole("navigation", { hidden: true })[0];
  if (!nav) throw new Error("no navigation landmark");
  return nav;
}

async function drawer(): Promise<HTMLElement> {
  const found = (await screen.findByLabelText("Close navigation")).closest('[role="presentation"]');
  if (!(found instanceof HTMLElement)) throw new Error("no drawer");
  return found;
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

  it("marks only the current page in the navigation, and Home only at /", () => {
    const { unmount } = shell("/");
    const nav = () => within(firstNav());
    expect(nav().getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe("page");
    expect(
      nav().getByRole("link", { name: "Review entries" }).getAttribute("aria-current"),
    ).toBeNull();
    unmount();
    shell("/review");
    expect(nav().getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBeNull();
    expect(nav().getByRole("link", { name: "Review entries" }).getAttribute("aria-current")).toBe(
      "page",
    );
    expect(nav().getByRole("link", { name: "Account" }).getAttribute("aria-current")).toBeNull();
  });

  it("names the app, groups the links, and links the app's name to Home", () => {
    shell("/record");
    const nav = within(firstNav());
    expect(screen.getByRole("navigation", { name: "Global", hidden: true })).toBeDefined();
    expect(nav.getByRole("link", { name: "Time entries" }).getAttribute("href")).toBe("/");
    expect(nav.getByText("Workspace")).toBeDefined();
    expect(nav.getByText("Account", { selector: "p" })).toBeDefined();
  });

  it.each([
    ["/record", "Record a time entry"],
    ["/review", "Review entries"],
    ["/review/", "Review entries"],
    ["/account", "Account"],
  ])("shows a breadcrumb for %s with a link back to Home", (path, name) => {
    shell(path);
    const header = within(screen.getByRole("banner"));
    expect(header.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/");
    expect(header.getByText("/")).toBeDefined();
    expect(header.getByText(name, { selector: "b" })).toBeDefined();
  });

  it("shows only 'Home' in the breadcrumb at the landing page and at a page the shell does not know", () => {
    const { unmount } = shell("/");
    let header = within(screen.getByRole("banner"));
    expect(header.getByText("Home", { selector: "b" })).toBeDefined();
    expect(header.queryByRole("link", { name: "Home" })).toBeNull();
    expect(header.queryByText("/")).toBeNull();
    unmount();
    shell("/elsewhere");
    header = within(screen.getByRole("banner"));
    expect(header.getByText("Home", { selector: "b" })).toBeDefined();
    expect(header.queryByText("/")).toBeNull();
  });

  it("opens the navigation drawer from the menu button and closes it with Close navigation", async () => {
    shell("/record");
    const open = screen.getByLabelText("Open navigation");
    expect(open.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByLabelText("Close navigation")).toBeNull();
    expect(screen.getAllByRole("navigation")).toHaveLength(1);
    fireEvent.click(open);
    expect(await screen.findByLabelText("Close navigation")).toBeDefined();
    expect(screen.getAllByRole("navigation", { hidden: true })).toHaveLength(2);
    expect(screen.getByLabelText("Open navigation").getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(screen.getByLabelText("Close navigation"));
    await waitFor(() => {
      expect(screen.queryByLabelText("Close navigation")).toBeNull();
    });
    expect(screen.getByLabelText("Open navigation").getAttribute("aria-expanded")).toBe("false");
  });

  it("closes the drawer when a link in it is followed", async () => {
    shell("/");
    fireEvent.click(screen.getByLabelText("Open navigation"));
    const dialog = await drawer();
    fireEvent.click(within(dialog).getByRole("link", { name: "Review entries", hidden: true }));
    await waitFor(() => {
      expect(screen.queryByLabelText("Close navigation")).toBeNull();
    });
    expect(screen.getByText("Review page")).toBeDefined();
  });

  it("closes the drawer when the app's name in it is followed", async () => {
    shell("/record");
    fireEvent.click(screen.getByLabelText("Open navigation"));
    const dialog = await drawer();
    fireEvent.click(within(dialog).getByRole("link", { name: "Time entries", hidden: true }));
    await waitFor(() => {
      expect(screen.queryByLabelText("Close navigation")).toBeNull();
    });
    expect(screen.getByText("Home page")).toBeDefined();
  });

  it("closes the drawer when it is dismissed with Escape", async () => {
    shell("/");
    fireEvent.click(screen.getByLabelText("Open navigation"));
    const dialog = await drawer();
    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByLabelText("Close navigation")).toBeNull();
    });
  });

  it("shows the sign-in line in the footer only to a signed-in user with a provider", () => {
    const footer = () => within(screen.getByRole("contentinfo"));
    signIn.state = { ...signIn.state, enabled: true, isSignedIn: true, isLoading: false };
    const a = shell();
    expect(footer().getByText("Time entries")).toBeDefined();
    expect(footer().getByText("Signed in with Microsoft Entra ID")).toBeDefined();
    a.unmount();
    signIn.state = { ...signIn.state, enabled: true, isSignedIn: false };
    const b = shell();
    expect(footer().queryByText("Signed in with Microsoft Entra ID")).toBeNull();
    b.unmount();
    signIn.state = { ...signIn.state, enabled: false, isSignedIn: true };
    shell();
    expect(footer().queryByText("Signed in with Microsoft Entra ID")).toBeNull();
    expect(screen.queryByRole("button", { name: "Sign out" })).toBeNull();
  });

  it("offers Sign out only with a provider and a session, and Sign in only with a provider and none", () => {
    signIn.state = { ...signIn.state, enabled: false, isSignedIn: false, isLoading: false };
    const a = shell();
    expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
    a.unmount();
    signIn.state = { ...signIn.state, enabled: true, isSignedIn: true, isLoading: true };
    shell();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
  });

  it("shows the signed-in user's name and role in the header", async () => {
    signIn.state = { ...signIn.state, enabled: true, isSignedIn: true, isLoading: false };
    shell("/");
    expect(await screen.findByText("Ada Lovelace")).toBeDefined();
    expect(screen.getByText("Reader")).toBeDefined();
  });
});
