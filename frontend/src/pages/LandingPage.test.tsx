import { render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { AREAS } from "../lib/areas";
import { LandingPage } from "./LandingPage";

describe("LandingPage", () => {
  it("[CGNZ101-C-0002] renders one link per primary area with its own href", () => {
    render(
      <RouterProvider
        router={createMemoryRouter([{ path: "/", element: <LandingPage /> }], {
          initialEntries: ["/"],
        })}
      />,
    );
    expect(AREAS.map((a) => a.path)).toEqual(["/record-time-entry", "/review-entries"]);
    const links = screen.getAllByRole("link");
    for (const area of AREAS) {
      const matching = links.filter((l) => l.getAttribute("href") === area.path);
      expect(matching.length).toBeGreaterThan(0);
      expect(within(matching[0]!).getByText(area.label)).toBeDefined();
    }
  });
});
