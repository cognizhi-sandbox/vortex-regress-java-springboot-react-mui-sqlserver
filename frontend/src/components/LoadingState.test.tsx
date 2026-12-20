import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LoadingState } from "./LoadingState";

describe("LoadingState", () => {
  it("shows a spinner with the default spoken label", () => {
    render(<LoadingState />);
    expect(screen.getByTestId("loading-frame")).toBeDefined();
    expect(screen.getByRole("progressbar", { name: "Loading" })).toBeDefined();
  });

  it("uses the label it is given", () => {
    render(<LoadingState label="Loading your entries" />);
    expect(screen.getByRole("progressbar", { name: "Loading your entries" })).toBeDefined();
  });
});
