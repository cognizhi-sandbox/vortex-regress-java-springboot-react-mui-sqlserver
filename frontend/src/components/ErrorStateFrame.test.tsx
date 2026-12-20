import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";

describe("ErrorState details", () => {
  it("is an alert named by its default title, with the badge, message and no reference", () => {
    render(
      <MemoryRouter>
        <ErrorState message="Server down." onRetry={vi.fn<() => void>()} />
      </MemoryRouter>,
    );
    const frame = screen.getByRole("alert");
    expect(frame.getAttribute("data-testid")).toBe("error-frame");
    expect(frame.getAttribute("aria-labelledby")).toBe("error-frame-title");
    expect(screen.getByRole("heading", { name: "We couldn't load this page" })).toBeDefined();
    expect(frame.textContent).toContain("Couldn't load");
    expect(frame.textContent).toContain("Server down.");
    expect(frame.textContent).not.toContain("give your Admin this reference");
  });

  it("uses a custom title, shows the request reference and calls onRetry", () => {
    const onRetry = vi.fn<() => void>();
    render(
      <MemoryRouter>
        <ErrorState title="Entries failed" message="m" onRetry={onRetry} requestId="req-42" />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "Entries failed" })).toBeDefined();
    expect(screen.getByRole("alert").textContent).toContain(
      "If it keeps happening, give your Admin this reference:req-42",
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("links to Home inside a router and omits the link outside one", () => {
    const { unmount } = render(
      <MemoryRouter>
        <ErrorState message="m" onRetry={vi.fn<() => void>()} />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "Go to Home" }).getAttribute("href")).toBe("/");
    unmount();
    render(<ErrorState message="m" onRetry={vi.fn<() => void>()} />);
    expect(screen.queryByRole("link", { name: "Go to Home" })).toBeNull();
  });
});

describe("EmptyState details", () => {
  it("is labelled by its title and has no action area without an action", () => {
    render(<EmptyState title="Nothing" message="msg" />);
    const frame = screen.getByTestId("empty-frame");
    expect(frame.getAttribute("aria-labelledby")).toBe("empty-frame-title");
    expect(frame.getAttribute("role")).toBeNull();
    expect(screen.getByRole("heading", { name: "Nothing" })).toBeDefined();
    expect(frame.querySelectorAll("button, a").length).toBe(0);
    expect(frame.children.length).toBe(3);
  });
});
