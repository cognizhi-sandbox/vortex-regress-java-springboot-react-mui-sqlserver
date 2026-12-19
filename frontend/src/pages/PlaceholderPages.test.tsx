import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { RecordPage } from "./RecordPage";
import { ReviewPage } from "./ReviewPage";

function at(path: string) {
  const router = createMemoryRouter(
    [
      { path: "/record", element: <RecordPage /> },
      { path: "/review", element: <ReviewPage /> },
    ],
    { initialEntries: [path] },
  );
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ subject: "u", name: "Ada", roles: ["Reader"] })),
  );
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

describe("placeholder pages", () => {
  it("[CGNZ92-C-0005] the record page shows its title", () => {
    at("/record");
    expect(screen.getByRole("heading", { level: 1, name: "Record a time entry" })).toBeDefined();
  });

  it("[CGNZ92-C-0005] the review page shows its title and the shared empty frame", () => {
    at("/review");
    expect(screen.getByRole("heading", { level: 1, name: "Review entries" })).toBeDefined();
    expect(screen.getByRole("status").textContent).toMatch(/nothing to show/i);
  });

  it("the review page describes itself and offers to record an entry", () => {
    at("/review");
    expect(screen.getByText("Your time entries, newest first.")).toBeDefined();
    expect(screen.getByRole("status").textContent).toContain(
      "Entries you record show up here, newest first. Record the hours you worked today to get started.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Record a time entry" }));
    expect(screen.getByRole("heading", { level: 1, name: "Record a time entry" })).toBeDefined();
  });
});
