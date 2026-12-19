import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RecordPage } from "./RecordPage";

function today(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${String(d.getFullYear())}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function renderPage(fetchMock: ReturnType<typeof vi.fn<typeof fetch>>) {
  vi.stubGlobal("fetch", fetchMock);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter([{ path: "/record", element: <RecordPage /> }], {
    initialEntries: ["/record"],
  });
  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

const me = () => Response.json({ subject: "u", name: "Priya Menon", roles: ["Reader"] });

function posts(mock: ReturnType<typeof vi.fn<typeof fetch>>) {
  return mock.mock.calls.filter(([, init]) => init?.method === "POST");
}

describe("RecordPage", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("[CGNZ92-C-0024] shows the Date, Hours and Note fields and a Save button", () => {
    renderPage(vi.fn<typeof fetch>(async () => me()));
    expect(screen.getByLabelText("Date")).toBeDefined();
    expect(screen.getByLabelText("Hours")).toBeDefined();
    expect(screen.getByLabelText("Note")).toBeDefined();
    expect(screen.getByRole("button", { name: "Save" })).toBeDefined();
  });

  it("[CGNZ92-C-0027] rejects 0 and 25 hours in the browser and sends nothing", async () => {
    const mock = vi.fn<typeof fetch>(async () => me());
    renderPage(mock);
    for (const hours of ["0", "25"]) {
      fireEvent.change(screen.getByLabelText("Date"), { target: { value: today() } });
      fireEvent.change(screen.getByLabelText("Hours"), { target: { value: hours } });
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      expect(
        await screen.findAllByText("Enter more than 0 and at most 24 hours."),
      ).not.toHaveLength(0);
      expect(screen.getByLabelText("Hours").getAttribute("aria-invalid")).toBe("true");
    }
    expect(posts(mock)).toHaveLength(0);
  });

  it("[CGNZ92-C-0028] rejects tomorrow's date in the browser and sends nothing", async () => {
    const mock = vi.fn<typeof fetch>(async () => me());
    renderPage(mock);
    fireEvent.change(screen.getByLabelText("Date"), { target: { value: today(1) } });
    fireEvent.change(screen.getByLabelText("Hours"), { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect((await screen.findAllByText(/Choose today or an earlier date/)).length).toBeGreaterThan(
      0,
    );
    expect(screen.getByLabelText("Date").getAttribute("aria-invalid")).toBe("true");
    expect(posts(mock)).toHaveLength(0);
  });

  it("saves a valid entry, says so and empties the form", async () => {
    const mock = vi.fn<typeof fetch>(async (_url, init) =>
      init?.method === "POST"
        ? Response.json(
            { id: 1, userId: "u", entryDate: today(), hours: 7.5, note: "x", createdAt: "now" },
            { status: 201 },
          )
        : me(),
    );
    renderPage(mock);
    fireEvent.change(screen.getByLabelText("Date"), { target: { value: today() } });
    fireEvent.change(screen.getByLabelText("Hours"), { target: { value: "7.5" } });
    fireEvent.change(screen.getByLabelText("Note"), { target: { value: "  hello  " } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Entry saved")).toBeDefined();
    const [, init] = posts(mock)[0] ?? [];
    expect(JSON.parse(String(init?.body))).toEqual({
      entryDate: today(),
      hours: 7.5,
      note: "  hello  ",
    });
    await waitFor(() =>
      expect((screen.getByLabelText("Hours") as HTMLInputElement).value).toBe(""),
    );
  });

  it("keeps the details and offers Try again when the save fails", async () => {
    const mock = vi.fn<typeof fetch>(async (_url, init) =>
      init?.method === "POST" ? new Response("", { status: 500 }) : me(),
    );
    renderPage(mock);
    fireEvent.change(screen.getByLabelText("Date"), { target: { value: today() } });
    fireEvent.change(screen.getByLabelText("Hours"), { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Your entry wasn't saved")).toBeDefined();
    expect((screen.getByLabelText("Hours") as HTMLInputElement).value).toBe("3");
    expect(screen.getByRole("button", { name: "Try again" })).toBeDefined();
  });
});
