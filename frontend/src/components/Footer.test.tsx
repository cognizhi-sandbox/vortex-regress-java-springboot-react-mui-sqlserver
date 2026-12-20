import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Footer } from "./Footer";

const signIn = vi.hoisted(() => ({ enabled: true }));
vi.mock("../auth/session", () => ({ useSignIn: () => ({ enabled: signIn.enabled }) }));

describe("Footer", () => {
  it("names the product, the provider and where to get help when sign-in is on", () => {
    signIn.enabled = true;
    render(<Footer />);
    const footer = screen.getByRole("contentinfo");
    expect(footer.textContent).toContain("Time entries");
    expect(footer.textContent).toContain("Signed in with Microsoft Entra ID");
    expect(footer.textContent).toContain("Need help? Ask your Time entries Admin.");
  });

  it("leaves the provider out when sign-in is off", () => {
    signIn.enabled = false;
    render(<Footer />);
    const footer = screen.getByRole("contentinfo");
    expect(footer.textContent).not.toContain("Microsoft Entra ID");
    expect(footer.textContent).toContain("Need help? Ask your Time entries Admin.");
  });
});
