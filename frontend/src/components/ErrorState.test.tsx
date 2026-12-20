import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ErrorState } from "./ErrorState";

function Page({ load }: { load: () => Promise<string> }) {
  const q = useQuery({ queryKey: ["p"], queryFn: load, retry: false });
  if (q.isError) return <ErrorState message="Could not load." onRetry={() => void q.refetch()} />;
  return <p>{q.data ?? "loading"}</p>;
}

describe("ErrorState", () => {
  it("[CGNZ101-C-0006] shows the error frame and retry repeats the request", async () => {
    const load = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("500"))
      .mockResolvedValue("Page content");
    render(
      <QueryClientProvider client={new QueryClient()}>
        <Page load={load} />
      </QueryClientProvider>,
    );
    const frame = await screen.findByTestId("error-frame");
    expect(frame.textContent).toContain("Could not load.");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Page content")).toBeDefined();
    expect(load).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId("error-frame")).toBeNull();
  });
});
