import { render } from "@testing-library/react";
import type { ComponentType } from "react";
import { describe, expect, it } from "vitest";

import * as icons from "./icons";

const EXPECTED: Record<string, string[]> = {
  HomeIcon: ["M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"],
  ClockIcon: ["M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16z", "M12 9v4l2.5 2.5M9 2h6"],
  ChartIcon: ["M3 3v18h18", "M7 15v2M11 11v6M15 8v9M19 12v5"],
  ShieldIcon: ["M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z", "m9 12 2 2 4-4"],
  ArrowIcon: ["M5 12h14M13 6l6 6-6 6"],
  PlusIcon: ["M12 5v14M5 12h14"],
  MenuIcon: ["M4 6h16M4 12h16M4 18h16"],
  InboxIcon: [
    "M22 12h-6l-2 3h-4l-2-3H2",
    "M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z",
  ],
  AlertIcon: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", "M12 8v5M12 16.5v.5"],
  RetryIcon: [
    "M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5",
    "M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5",
  ],
  SignOutIcon: ["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"],
  CloseIcon: ["M6 6l12 12M18 6 6 18"],
};

describe("icons", () => {
  it("exports exactly the icons of the design", () => {
    expect(Object.keys(icons).sort()).toEqual(Object.keys(EXPECTED).sort());
  });

  for (const [name, paths] of Object.entries(EXPECTED)) {
    it(`${name} draws its paths as a hidden, outlined line icon`, () => {
      const Icon = Object.entries(icons).find(([key]) => key === name)?.[1] as
        | ComponentType
        | undefined;
      if (!Icon) throw new Error(`no icon ${name}`);
      const { container } = render(<Icon />);
      const svg = container.querySelector("svg");
      if (!svg) throw new Error("no svg");
      expect(svg.getAttribute("aria-hidden")).toBe("true");
      expect(svg.getAttribute("stroke")).toBe("currentColor");
      expect(svg.getAttribute("stroke-width")).toBe("2");
      expect(svg.getAttribute("stroke-linecap")).toBe("round");
      expect(svg.getAttribute("stroke-linejoin")).toBe("round");
      expect(svg.style.fill).toBe("none");
      expect([...svg.querySelectorAll("path")].map((p) => p.getAttribute("d"))).toEqual(paths);
    });
  }

  it("lets a caller's props through, and keeps the outline when a style is given", () => {
    const { container } = render(<icons.HomeIcon style={{ color: "red" }} data-x="1" />);
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("data-x")).toBe("1");
    expect(svg?.style.fill).toBe("none");
    expect(svg?.style.color).toBe("red");
  });
});
