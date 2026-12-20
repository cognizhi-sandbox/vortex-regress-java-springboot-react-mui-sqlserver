import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PageHeader } from "./PageHeader";

describe("PageHeader", () => {
  it("shows the title as the page heading, the description and the action", () => {
    render(<PageHeader title="Entries" description="Your entries." action={<button>Go</button>} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Entries");
    expect(screen.getByText("Your entries.")).toBeDefined();
    expect(screen.getByRole("button", { name: "Go" })).toBeDefined();
  });

  it("renders no action area without an action", () => {
    const { container } = render(<PageHeader title="T" description="D" />);
    expect(container.querySelectorAll("button").length).toBe(0);
    expect(container.firstElementChild?.children.length).toBe(1);
  });
});
