import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ReviewPage } from "./ReviewPage";

interface Setup {
  roles?: string[];
  rows?: {
    id: number;
    userId: string;
    entryDate: string;
    hours: number;
    note: string;
    createdAt: string;
  }[];
  holidaysAvailable?: boolean;
}

const ROWS = [
  {
    id: 3,
    userId: "u1",
    entryDate: "2026-04-22",
    hours: 6,
    note: "newest",
    createdAt: "2026-04-01T10:00:00Z",
  },
  {
    id: 2,
    userId: "u1",
    entryDate: "2026-04-15",
    hours: 5,
    note: "middle",
    createdAt: "2026-04-01T10:00:00Z",
  },
  {
    id: 1,
    userId: "u1",
    entryDate: "2026-04-08",
    hours: 4,
    note: "oldest",
    createdAt: "2026-04-01T10:00:00Z",
  },
];

function renderPage({ roles = ["Reader"], rows = ROWS, holidaysAvailable = true }: Setup = {}) {
  const fetchMock = vi.fn<typeof fetch>(async (input) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (url.includes("/api/me")) return Response.json({ subject: "u1", name: "Ada", roles });
    if (url.includes("/api/daily-totals")) {
      return Response.json({
        days: [{ date: "2026-04-08", hours: 5 }],
        holidays: holidaysAvailable ? [{ date: "2026-04-27", name: "King's Day" }] : [],
        holidaysAvailable,
      });
    }
    if (url.includes("/api/weeks/lock")) return Response.json({ monday: "2026-04-20" });
    return Response.json({ content: rows, page: 0, size: 20, totalElements: rows.length });
  });
  vi.stubGlobal("fetch", fetchMock);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter([{ path: "/review", element: <ReviewPage /> }], {
    initialEntries: ["/review"],
  });
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return fetchMock;
}

const urls = (m: ReturnType<typeof vi.fn<typeof fetch>>) =>
  m.mock.calls.map(([u]) => (typeof u === "string" ? u : u instanceof URL ? u.href : u.url));

describe("ReviewPage", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("[CGNZ92-C-0010] lists own entries newest first by default", async () => {
    const mock = renderPage();
    expect(await screen.findByText("newest")).toBeDefined();
    const notes = screen
      .getAllByRole("row")
      .map((r) => r.textContent ?? "")
      .filter((t) => /newest|middle|oldest/.test(t));
    expect(notes.map((t) => /newest|middle|oldest/.exec(t)?.[0])).toEqual([
      "newest",
      "middle",
      "oldest",
    ]);
    expect(
      urls(mock).some(
        (u) => u.includes("/api/time-entries?") && u.includes("sort=entryDate%2Cdesc"),
      ),
    ).toBe(true);
  });

  it("[CGNZ92-C-0011] sorting by hours asks the server for ascending, then descending", async () => {
    const mock = renderPage();
    await screen.findByText("newest");
    const header = screen.getByRole("columnheader", { name: /hours/i });
    fireEvent.click(header);
    await waitFor(() => expect(urls(mock).some((u) => u.includes("sort=hours%2Casc"))).toBe(true));
    fireEvent.click(screen.getByRole("columnheader", { name: /hours/i }));
    await waitFor(() => expect(urls(mock).some((u) => u.includes("sort=hours%2Cdesc"))).toBe(true));
  });

  it("[CGNZ92-C-0012] shows the day's total from the daily totals", async () => {
    renderPage();
    expect(await screen.findByRole("img", { name: /5 h on 8 Apr/ })).toBeDefined();
  });

  it("[CGNZ92-C-0013] an Admin switches the table to everyone's entries", async () => {
    const mock = renderPage({ roles: ["Admin"] });
    fireEvent.click(await screen.findByRole("button", { name: "Everyone's entries" }));
    await waitFor(() =>
      expect(urls(mock).some((u) => u.includes("/api/time-entries/all"))).toBe(true),
    );
    expect(await screen.findByRole("columnheader", { name: /person/i })).toBeDefined();
  });

  it("[CGNZ92-C-0014] a Reader is not offered Everyone's entries or Lock a week", async () => {
    const mock = renderPage({ roles: ["Reader"] });
    await screen.findByText("newest");
    expect(screen.queryByRole("button", { name: "Everyone's entries" })).toBeNull();
    expect(screen.queryByRole("button", { name: /lock a week/i })).toBeNull();
    expect(urls(mock).some((u) => u.includes("/all"))).toBe(false);
  });

  it("[CGNZ92-C-0015] marks a public holiday in the shown period", async () => {
    renderPage();
    expect(await screen.findByText(/27 Apr · King's Day/)).toBeDefined();
  });

  it("[CGNZ92-C-0018] says holidays are not marked when the service is down, and keeps the hours", async () => {
    renderPage({ holidaysAvailable: false });
    expect(await screen.findByText(/Public holidays aren.t marked/)).toBeDefined();
    expect(screen.getByRole("img", { name: /5 h on 8 Apr/ })).toBeDefined();
    expect(screen.queryByText(/King's Day/)).toBeNull();
  });

  it("the table offers no edit or delete control", async () => {
    renderPage();
    await screen.findByText("newest");
    expect(screen.queryByRole("button", { name: /^(edit|delete)|remove (entry|row)/i })).toBeNull();
  });

  it("shows an empty state with a way to record hours when there are no entries", async () => {
    renderPage({ rows: [] });
    expect(await screen.findByText("No entries yet")).toBeDefined();
    expect(screen.getByRole("button", { name: /record a time entry/i })).toBeDefined();
  });

  it("[CGNZ92-C-0046] an Admin locks a week after confirming the date", async () => {
    const mock = renderPage({ roles: ["Admin"] });
    fireEvent.click(await screen.findByRole("button", { name: /lock a week/i }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText("A date in the week"), {
      target: { value: "2026-04-22" },
    });
    fireEvent.click(within(dialog).getByRole("button", { name: /^lock week$/i }));
    await waitFor(() => {
      const call = mock.mock.calls.find(
        ([u]) => typeof u === "string" && u.includes("/api/weeks/lock"),
      );
      expect(call).toBeDefined();
      expect(call?.[1]?.body).toBe(JSON.stringify({ date: "2026-04-22" }));
    });
    expect(await screen.findByText(/Week of 20 Apr 2026 is locked/)).toBeDefined();
  });
});
