import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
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

describe("page titles", () => {
  it("[CGNZ92-C-0005] the record page shows its title", () => {
    at("/record");
    expect(screen.getByRole("heading", { level: 1, name: "Record a time entry" })).toBeDefined();
  });

  it("[CGNZ92-C-0005] the review page shows its title", () => {
    at("/review");
    expect(screen.getByRole("heading", { level: 1, name: "Review entries" })).toBeDefined();
  });
});
