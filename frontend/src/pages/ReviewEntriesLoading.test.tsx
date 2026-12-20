import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { ReviewEntriesLoading } from "./ReviewEntriesLoading";

const state = vi.hoisted(() => ({ signedIn: false }));

vi.mock("../auth/session", () => ({
  useSignIn: () => ({
    enabled: true,
    isLoading: false,
    isSignedIn: state.signedIn,
    error: null,
    signIn: vi.fn<() => void>(),
    signOut: vi.fn<() => void>(),
  }),
}));

describe("ReviewEntriesLoading", () => {
  it("shows the page heading and description, and asks someone not signed in to sign in", () => {
    state.signedIn = false;
    render(
      <MemoryRouter>
        <ReviewEntriesLoading />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Review entries" })).toBeDefined();
    expect(
      screen.getByText("Your time entries, newest first, and your hours per day."),
    ).toBeDefined();
    expect(screen.getByRole("button", { name: /sign in/i })).toBeDefined();
  });

  it("shows only the heading to someone signed in", () => {
    state.signedIn = true;
    render(
      <MemoryRouter>
        <ReviewEntriesLoading />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Review entries" })).toBeDefined();
    expect(screen.queryByRole("button", { name: /sign in/i })).toBeNull();
  });
});
