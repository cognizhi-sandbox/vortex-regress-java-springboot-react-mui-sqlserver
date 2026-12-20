import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { AREAS } from "../lib/areas";
import { LandingPage } from "./LandingPage";

describe("LandingPage content", () => {
  it("names the product's purpose and offers the first area's action in the header", () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Welcome");
    expect(
      screen.getByText("Record the hours you work and look back over them, all in one place."),
    ).toBeDefined();
    const headerAction = screen
      .getAllByRole("link")
      .find((l) => l.textContent === "Record entry" && l.querySelector("svg"));
    expect(headerAction?.getAttribute("href")).toBe("/record-time-entry");
  });

  it("shows one card per area with its title, description, highlights and call to action", () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    for (const area of AREAS) {
      const card = screen
        .getAllByRole("link")
        .find((l) => l.getAttribute("href") === area.path && l.textContent?.includes(area.label))!;
      expect(within(card).getByRole("heading", { level: 2 }).textContent).toBe(area.label);
      expect(card.textContent).toContain(area.description);
      for (const h of area.highlights) expect(within(card).getByText(`· ${h}`)).toBeDefined();
      expect(within(card).getAllByRole("listitem").length).toBe(area.highlights.length);
      expect(card.textContent).toContain(area.cta);
      expect(card.querySelectorAll("svg").length).toBe(2);
    }
  });
});
