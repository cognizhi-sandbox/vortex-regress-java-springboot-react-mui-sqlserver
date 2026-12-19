import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EmptyFrame } from "./EmptyFrame";
import { ErrorFrame } from "./ErrorFrame";
import { LoadingFrame } from "./LoadingFrame";
import { PageHeader } from "./PageHeader";

/** A page in the shape every page takes: header, then loading, error or empty frame. */
function DataPage({ load }: { load: () => Promise<string[]> }) {
  const q = useQuery({ queryKey: ["rows"], queryFn: load });
  return (
    <>
      <PageHeader title="Rows" description="All rows" />
      {q.isPending && <LoadingFrame />}
      {q.isError && <ErrorFrame onRetry={() => void q.refetch()} />}
      {q.isSuccess && q.data.length === 0 && (
        <EmptyFrame title="Nothing to show yet" message="Rows you add appear here." />
      )}
      {q.isSuccess && q.data.length > 0 && <p>{q.data.join(",")}</p>}
    </>
  );
}

function renderPage(load: () => Promise<string[]>) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <DataPage load={load} />
    </QueryClientProvider>,
  );
}

describe("shared frames", () => {
  it("[CGNZ92-C-0005] renders the shared empty frame when a page has no data", async () => {
    renderPage(async () => []);
    expect(await screen.findByText("Nothing to show yet")).toBeDefined();
    expect(screen.getByRole("status")).toBeDefined();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("[CGNZ92-C-0005] shows an optional action in the empty frame", () => {
    render(<EmptyFrame title="None" message="Nothing here." action={<button>Add one</button>} />);
    expect(screen.getByRole("button", { name: "Add one" })).toBeDefined();
  });

  it("[CGNZ92-C-0006] renders the error frame with retry that requests the data again", async () => {
    const load = vi.fn<() => Promise<string[]>>().mockRejectedValueOnce(new Error("boom"));
    load.mockResolvedValue(["a", "b"]);
    renderPage(load);
    expect(await screen.findByRole("alert")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("a,b")).toBeDefined();
    expect(load).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("[CGNZ92-C-0006] the error frame calls onRetry when Try again is selected", () => {
    const onRetry = vi.fn<() => void>();
    render(<ErrorFrame onRetry={onRetry} />);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("[CGNZ92-C-0005] the loading frame announces loading", () => {
    render(<LoadingFrame />);
    expect(screen.getByRole("status").textContent).toContain("Loading");
  });

  it("[CGNZ92-C-0004] the page header shows title, description and action", () => {
    render(
      <PageHeader title="Review entries" description="Newest first" action={<a href="/x">Go</a>} />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Review entries" })).toBeDefined();
    expect(screen.getByText("Newest first")).toBeDefined();
    expect(screen.getByRole("link", { name: "Go" })).toBeDefined();
  });
});
