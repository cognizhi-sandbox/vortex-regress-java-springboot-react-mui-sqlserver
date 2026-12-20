import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AreaIcon } from "./AreaIcon";

const NAMES = [
  "home",
  "record-time-entry",
  "review-entries",
  "brand",
  "plus",
  "arrow",
  "inbox",
  "warning",
  "refresh",
  "close",
  "menu",
  "account",
  "alert",
  "calendar",
  "lock",
  "chevron-left",
];

function pathOf(name: string): string | null {
  const { container, unmount } = render(<AreaIcon name={name} />);
  const d = container.querySelector("svg path")?.getAttribute("d") ?? null;
  unmount();
  return d;
}

describe("AreaIcon", () => {
  it("draws a distinct, non-empty path for every icon name", () => {
    const paths = NAMES.map(pathOf);
    for (const d of paths) expect(d).toMatch(/^M[\d\s.,MmLlHhVvAaCcSsZz-]+$/);
    expect(new Set(paths).size).toBe(NAMES.length);
  });

  it("draws an empty path for an unknown name", () => {
    expect(pathOf("nope")).toBe("");
  });

  it("is an unfilled line icon with round caps and a 1.8 stroke", () => {
    const { container } = render(<AreaIcon name="plus" />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("fill")).toBe("none");
    expect(svg.getAttribute("stroke")).toBe("currentColor");
    expect(svg.getAttribute("stroke-width")).toBe("1.8");
    expect(svg.getAttribute("stroke-linecap")).toBe("round");
    expect(svg.getAttribute("stroke-linejoin")).toBe("round");
  });
});
