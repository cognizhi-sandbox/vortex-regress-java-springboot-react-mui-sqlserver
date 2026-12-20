import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("[CGNZ101-C-0005] shows the shared empty frame with its next step", () => {
    render(
      <EmptyState
        title="No entries yet"
        message="Record your first entry."
        action={<a href="/x">Record</a>}
      />,
    );
    const frame = screen.getByTestId("empty-frame");
    expect(frame.textContent).toContain("No entries yet");
    expect(frame.textContent).toContain("Record your first entry.");
    expect(screen.getByRole("link", { name: "Record" })).toBeDefined();
  });
});
