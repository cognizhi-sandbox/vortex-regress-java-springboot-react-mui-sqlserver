import { fireEvent, render, screen } from "@testing-library/react";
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

  it("the record page describes itself and says the form is coming", () => {
    at("/record");
    expect(screen.getByText("Log the hours you worked on a date.")).toBeDefined();
    expect(screen.getByRole("status").textContent).toContain("Nothing to show yet");
    expect(screen.getByRole("status").textContent).toContain(
      "Recording time entries is coming. This page will hold the form.",
    );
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
