import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { AREAS } from "../lib/areas";
import { PlaceholderPage } from "./PlaceholderPage";

function open(index: number) {
  const area = AREAS[index]!;
  render(
    <MemoryRouter>
      <PlaceholderPage area={area} />
    </MemoryRouter>,
  );
  return area;
}

describe("PlaceholderPage", () => {
  it("Record a time entry: header, empty frame and a link back to the landing page, without a header action", () => {
    const area = open(0);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(area.pageTitle);
    expect(screen.getByText(area.pageDescription)).toBeDefined();
    const frame = screen.getByTestId("empty-frame");
    expect(frame.textContent).toContain(area.empty.title);
    expect(frame.textContent).toContain(area.empty.message);
    const back = within(frame).getByRole("link", { name: area.empty.cta });
    expect(back.getAttribute("href")).toBe("/");
    expect(back.querySelector("svg")).toBeNull();
    // the area's own link is not offered as its header action
    expect(screen.getAllByRole("link").length).toBe(1);
  });

  it("Review entries: the header offers Record entry and the frame links to recording", () => {
    const area = open(1);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Entries");
    const links = screen.getAllByRole("link");
    expect(links.length).toBe(2);
    const header = links.find((l) => l.textContent === "Record entry")!;
    expect(header.getAttribute("href")).toBe("/record-time-entry");
    expect(header.querySelector("svg")).not.toBeNull();
    const cta = within(screen.getByTestId("empty-frame")).getByRole("link", {
      name: area.empty.cta,
    });
    expect(cta.getAttribute("href")).toBe("/record-time-entry");
    expect(cta.querySelector("svg")).not.toBeNull();
  });
});
