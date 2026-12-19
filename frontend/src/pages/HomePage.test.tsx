import { render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { HomePage } from "./HomePage";

describe("HomePage", () => {
  it("[CGNZ92-C-0001][CGNZ92-C-0002] renders one link per primary area in the main content", () => {
    const router = createMemoryRouter([
      {
        path: "/",
        element: (
          <main>
            <HomePage />
          </main>
        ),
      },
    ]);
    render(<RouterProvider router={router} />);
    const main = screen.getByRole("main");
    expect(screen.getByRole("heading", { level: 1 })).toBeDefined();
    const record = within(main).getByRole("link", { name: /^Record a time entry$/ });
    const review = within(main).getByRole("link", { name: /^Review entries$/ });
    const account = within(main).getByRole("link", { name: /^Account$/ });
    expect(record.getAttribute("href")).toBe("/record");
    expect(review.getAttribute("href")).toBe("/review");
    expect(account.getAttribute("href")).toBe("/account");
    expect(within(main).getAllByRole("link")).toHaveLength(3);
  });
});
