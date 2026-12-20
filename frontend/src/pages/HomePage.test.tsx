import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { HomePage } from "./HomePage";

function renderPage(client = new QueryClient({ defaultOptions: { queries: { retry: false } } })) {
  return render(
    <QueryClientProvider client={client}>
      <HomePage />
    </QueryClientProvider>,
  );
}

describe("HomePage", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("greets the world and shows the first user", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ id: 1, name: "Ada Lovelace", email: "ada@example.com" })),
    );
    renderPage();
    expect(screen.getByRole("heading", { name: "Hello, world" })).toBeDefined();
    expect(screen.getByLabelText("Loading the user")).toBeDefined();
    expect(await screen.findByText("Ada Lovelace")).toBeDefined();
    expect(screen.queryByLabelText("Loading the user")).toBeNull();
  });

  it("keeps the user under the query key of that user", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ id: 1, name: "Ada Lovelace", email: "ada@example.com" })),
    );
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    renderPage(client);
    expect(await screen.findByText("Ada Lovelace")).toBeDefined();
    expect(client.getQueryData(["user", 1])).toMatchObject({ id: 1 });
  });

  it("says when the user cannot be read", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status: 500 })),
    );
    renderPage();
    expect(await screen.findByText("The user could not be read (HTTP 500).")).toBeDefined();
    expect(screen.queryByLabelText("Loading the user")).toBeNull();
  });
});
