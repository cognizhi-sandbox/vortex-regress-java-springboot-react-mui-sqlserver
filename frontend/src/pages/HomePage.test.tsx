import { fireEvent, render, screen, within } from "@testing-library/react";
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

  function home() {
    const router = createMemoryRouter(
      [
        { path: "/", element: <HomePage /> },
        { path: "/record", element: <p>Record route</p> },
      ],
      { initialEntries: ["/"] },
    );
    return render(<RouterProvider router={router} />);
  }

  it("welcomes the user and offers the main action, which opens the record page", () => {
    home();
    expect(screen.getByRole("heading", { level: 1, name: "Welcome back" })).toBeDefined();
    expect(
      screen.getByText("Record the hours you worked and review where your time went."),
    ).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Record a time entry" }));
    expect(screen.getByText("Record route")).toBeDefined();
  });

  it("describes each area with its description and call to action", () => {
    home();
    for (const text of [
      "Log the hours you worked on a date, with a short note.",
      "Record hours",
      "See your entries newest first, and your hours per day on a chart with public holidays marked.",
      "Review entries",
      "Check who you are signed in as and which role you have.",
      "View account",
    ]) {
      expect(screen.getAllByText(text).length).toBeGreaterThan(0);
    }
    expect(screen.getByRole("link", { name: "Account" }).getAttribute("href")).toBe("/account");
  });

  it("lists the rules for entries under Good to know, numbered", () => {
    home();
    expect(screen.getByRole("heading", { level: 2, name: "Good to know" })).toBeDefined();
    for (const text of [
      "Hours per entry",
      "More than 0 and at most 24. You can add several entries for the same day.",
      "Today or earlier",
      "Dates in the future can't be recorded, and nor can dates in a locked week.",
      "Short notes",
      "Up to 500 characters. Saved entries can't be edited, so check before you save.",
      "1",
      "2",
      "3",
    ]) {
      expect(screen.getByText(text)).toBeDefined();
    }
  });
});
