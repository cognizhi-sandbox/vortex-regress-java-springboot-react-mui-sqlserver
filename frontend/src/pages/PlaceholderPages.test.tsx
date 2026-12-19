import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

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
  return render(<RouterProvider router={router} />);
}

describe("placeholder pages", () => {
  it("[CGNZ92-C-0005] the record page shows its title and the shared empty frame", () => {
    at("/record");
    expect(screen.getByRole("heading", { level: 1, name: "Record a time entry" })).toBeDefined();
    expect(screen.getByRole("status")).toBeDefined();
  });

  it("[CGNZ92-C-0005] the review page shows its title and the shared empty frame", () => {
    at("/review");
    expect(screen.getByRole("heading", { level: 1, name: "Review entries" })).toBeDefined();
    expect(screen.getByRole("status").textContent).toMatch(/nothing to show/i);
  });
});
