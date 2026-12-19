import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EveryonesEntriesPage } from "./EveryonesEntriesPage";

function renderPage(roles: string[]) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ subject: "u", name: "Priya Menon", roles })),
  );
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter([{ path: "/", element: <EveryonesEntriesPage /> }]);
  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

describe("EveryonesEntriesPage", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("tells a Reader why they cannot see everyone's entries", async () => {
    renderPage(["Reader"]);
    expect(await screen.findByText("You don't have access to everyone's entries")).toBeDefined();
    expect(screen.getByText(/Priya Menon with the Reader role/)).toBeDefined();
    expect(screen.getByRole("button", { name: "Check your role" })).toBeDefined();
  });

  it("shows an Admin the page, not the refusal", async () => {
    renderPage(["Admin"]);
    expect(await screen.findByText("Nothing to show yet")).toBeDefined();
    expect(screen.queryByText("You don't have access to everyone's entries")).toBeNull();
  });
});
