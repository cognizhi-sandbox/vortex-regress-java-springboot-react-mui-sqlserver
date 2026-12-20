import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

import * as api from "../lib/api";
import { ReviewEntriesPage } from "./ReviewEntriesPage";

vi.mock("../auth/session", () => ({
  useSignIn: () => ({
    enabled: true,
    isLoading: false,
    isSignedIn: true,
    error: null,
    signIn: vi.fn<() => void>(),
    signOut: vi.fn<() => void>(),
  }),
}));

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

interface Row {
  id: number;
  owner: string;
  ownerName: string;
  date: string;
  hours: number;
  note: string | null;
}

const row = (id: number, date: string, hours: number, note: string | null, who = "u1"): Row => ({
  id,
  owner: who,
  ownerName: who === "u1" ? "Priya Shah" : who,
  date,
  hours,
  note,
});

const page = (content: Row[]) => ({
  content,
  page: 0,
  size: 25,
  totalElements: content.length,
  totalPages: 1,
});

const totals = (
  days: { date: string; totalHours: number }[],
  extra: Partial<{
    holidays: { date: string; name: string }[];
    holidaysAvailable: boolean;
  }> = {},
) => ({
  content: days.map((d) => ({ ...d, owner: null })),
  page: 0,
  size: 100,
  totalElements: days.length,
  totalPages: 1,
  holidays: extra.holidays ?? [],
  holidaysAvailable: extra.holidaysAvailable ?? true,
  country: "GB",
});

interface World {
  roles: string[];
  own: Row[];
  all?: Row[];
  days?: ReturnType<typeof totals>;
  entriesFail?: number;
  lock?: () => Response;
}

function serve(world: World) {
  let failures = world.entriesFail ?? 0;
  vi.spyOn(api, "fetchMe").mockResolvedValue({
    subject: "u1",
    name: "Daniel Okafor",
    roles: world.roles,
  });
  return vi.spyOn(api, "apiFetch").mockImplementation((path: string, init?: RequestInit) => {
    if (path === "me") {
      return Promise.resolve(json({ subject: "u1", name: "Daniel Okafor", roles: world.roles }));
    }
    if (path.startsWith("entries")) {
      if (failures > 0) {
        failures -= 1;
        return Promise.resolve(json({ title: "Server error", requestId: "req-9" }, 500));
      }
      const all = path.includes("scope=all");
      return Promise.resolve(json(page(all ? (world.all ?? world.own) : world.own)));
    }
    if (path.startsWith("daily-totals")) {
      return Promise.resolve(json(world.days ?? totals([])));
    }
    if (path === "week-locks" && init?.method === "POST") {
      return Promise.resolve(
        world.lock?.() ??
          json({ weekStart: "2026-12-14", lockedBy: "u1", lockedAt: "2026-12-20T14:32:00Z" }, 201),
      );
    }
    return Promise.resolve(json({}, 404));
  });
}

function open() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter(
    [
      { path: "/review-entries", element: <ReviewEntriesPage /> },
      { path: "/record-time-entry", element: <p>Record page</p> },
    ],
    { initialEntries: ["/review-entries"] },
  );
  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

const SAMPLE = [
  row(1, "2026-12-16", 7.75, "Incident review"),
  row(2, "2026-12-18", 4, "Release prep"),
  row(3, "2026-12-17", 3, null),
];

/** The date cells of the grid body, top to bottom. */
const bodyRows = () => within(screen.getByRole("grid")).getAllByRole("row").slice(1);

describe("ReviewEntriesPage", () => {
  it("[CGNZ101-C-0007] lists the user's own entries newest date first, asking for scope=own", async () => {
    const spy = serve({ roles: ["Reader"], own: SAMPLE });
    open();
    await screen.findByRole("grid");
    await waitFor(() => {
      expect(bodyRows()).toHaveLength(3);
    });
    const text = bodyRows().map((r) => r.textContent ?? "");
    expect(text[0]).toContain("Fri 18 Dec");
    expect(text[1]).toContain("Thu 17 Dec");
    expect(text[2]).toContain("Wed 16 Dec");
    expect(spy.mock.calls.some(([p]) => p.startsWith("entries?scope=own"))).toBe(true);
    expect(screen.getByRole("heading", { level: 1, name: "Review entries" })).toBeDefined();
  });

  it("[CGNZ101-C-0008] sorts by hours ascending, then descending, when the Hours heading is clicked", async () => {
    serve({ roles: ["Reader"], own: SAMPLE });
    open();
    await waitFor(() => {
      expect(bodyRows()).toHaveLength(3);
    });
    const header = screen.getByRole("columnheader", { name: /hours/i });
    fireEvent.click(header);
    await waitFor(() => {
      expect(bodyRows().map((r) => r.textContent)[0]).toContain("3.00");
    });
    fireEvent.click(header);
    await waitFor(() => {
      expect(bodyRows().map((r) => r.textContent)[0]).toContain("7.75");
    });
  });

  it("[CGNZ101-C-0009] an Admin turning on Everyone's entries sees every user's rows with an Owner column", async () => {
    const spy = serve({
      roles: ["Admin"],
      own: SAMPLE,
      all: [row(9, "2026-12-18", 4, "x", "tomas"), ...SAMPLE],
    });
    open();
    const toggle = await screen.findByLabelText(/^everyone's entries$/i);
    expect(screen.queryByRole("columnheader", { name: /owner/i })).toBeNull();
    fireEvent.click(toggle);
    await screen.findByRole("columnheader", { name: /owner/i });
    await waitFor(() => {
      expect(bodyRows()).toHaveLength(4);
    });
    expect(screen.getAllByRole("gridcell", { name: "tomas" }).length).toBeGreaterThan(0);
    expect(spy.mock.calls.some(([p]) => p.startsWith("daily-totals?scope=all"))).toBe(true);
    expect(spy.mock.calls.some(([p]) => p.startsWith("entries?scope=all"))).toBe(true);
  });

  it("[CGNZ101-C-0020] a Reader is not offered the Everyone's entries control or its text", async () => {
    serve({ roles: ["Reader"], own: SAMPLE });
    const { container } = open();
    await screen.findByRole("grid");
    expect(screen.queryByLabelText(/everyone/i)).toBeNull();
    expect(container.textContent).not.toMatch(/everyone.s entries/i);
    expect(screen.queryByRole("button", { name: /lock/i })).toBeNull();
  });

  it("a failed load shows the shared error frame, and Try again loads the page", async () => {
    serve({ roles: ["Reader"], own: SAMPLE, entriesFail: 1 });
    open();
    const frame = await screen.findByTestId("error-frame");
    expect(frame.textContent).toContain("req-9");
    fireEvent.click(within(frame).getByRole("button", { name: "Try again" }));
    await screen.findByRole("grid");
    await waitFor(() => {
      expect(bodyRows()).toHaveLength(3);
    });
    expect(screen.queryByTestId("error-frame")).toBeNull();
  });

  it("[CGNZ101-C-0006] a request that fails once shows the shared error frame, and its retry repeats the request", async () => {
    const spy = serve({ roles: ["Reader"], own: SAMPLE, entriesFail: 1 });
    open();
    const frame = await screen.findByTestId("error-frame");
    expect(frame.getAttribute("role")).toBe("alert");
    const before = spy.mock.calls.filter(([p]) => p.startsWith("entries")).length;
    fireEvent.click(within(frame).getByRole("button", { name: "Try again" }));
    await screen.findByRole("grid");
    expect(spy.mock.calls.filter(([p]) => p.startsWith("entries")).length).toBeGreaterThan(before);
  });

  it("[CGNZ101-C-0017] the chart's text alternative gives each day's total hours from the view", async () => {
    serve({
      roles: ["Reader"],
      own: SAMPLE,
      days: totals([{ date: "2026-12-18", totalHours: 7 }]),
    });
    open();
    const chart = await screen.findByRole("img", { name: /hours per day/i });
    await waitFor(() => {
      expect(chart.getAttribute("aria-label")).toContain("18 Dec: 7 hours");
    });
  });

  it("[CGNZ101-C-0010] a holiday in the range is marked on the chart and named in its text", async () => {
    serve({
      roles: ["Reader"],
      own: SAMPLE,
      days: totals([{ date: "2026-12-18", totalHours: 7 }], {
        holidays: [{ date: "2026-12-25", name: "Christmas Day" }],
      }),
    });
    open();
    await waitFor(() => {
      expect(
        screen.getByRole("img", { name: /hours per day/i }).getAttribute("aria-label"),
      ).toContain("25 Dec: public holiday (Christmas Day)");
    });
    expect(screen.getByText("Public holiday (GB)")).toBeDefined();
  });

  it("[CGNZ101-C-0013] when the Holidays service is unavailable the page still shows grid and chart with a notice", async () => {
    serve({
      roles: ["Reader"],
      own: SAMPLE,
      days: totals([{ date: "2026-12-18", totalHours: 7 }], { holidaysAvailable: false }),
    });
    open();
    const notice = await screen.findByText(/public holidays aren.t marked right now/i);
    expect(notice).toBeDefined();
    expect(screen.getByRole("grid")).toBeDefined();
    expect(screen.getByRole("img", { name: /hours per day/i })).toBeDefined();
    expect(screen.queryByTestId("error-frame")).toBeNull();
    expect(screen.queryByText("Public holiday (GB)")).toBeNull();
  });

  it("[CGNZ101-C-0014] an Admin picks a date, confirms, and the week is locked from its Monday to its Sunday", async () => {
    const spy = serve({ roles: ["Admin"], own: SAMPLE });
    open();
    const date = await screen.findByLabelText("Lock a week");
    fireEvent.change(date, { target: { value: "2026-12-16" } });
    expect(screen.getByText("Week Mon 14 Dec – Sun 20 Dec 2026")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Lock week" }));
    const dialog = await screen.findByRole("dialog", { name: "Lock the week of 14–20 Dec 2026?" });
    expect(dialog.textContent).toContain("A lock is final");
    fireEvent.click(within(dialog).getByRole("button", { name: "Lock week" }));
    const done = (await screen.findByText("Week of 14–20 Dec 2026 locked.")).closest(
      '[role="status"]',
    );
    expect(done?.textContent).toContain("Locked by Daniel Okafor");
    const post = spy.mock.calls.find(([p, init]) => p === "week-locks" && init?.method === "POST");
    expect(post?.[1]?.body).toBe(JSON.stringify({ date: "2026-12-16" }));
  });

  it("[CGNZ101-C-0019] a lock the server refuses as already locked says so and shows no confirmation", async () => {
    serve({
      roles: ["Admin"],
      own: SAMPLE,
      lock: () =>
        json({ title: "Week already locked", detail: "This week is already locked." }, 409),
    });
    open();
    fireEvent.change(await screen.findByLabelText("Lock a week"), {
      target: { value: "2026-12-16" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Lock week" }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Lock week" }));
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("already locked");
  });

  it("[CGNZ101-C-0016] the page offers no control to unlock a week", async () => {
    serve({ roles: ["Admin"], own: SAMPLE });
    open();
    await screen.findByLabelText("Lock a week");
    expect(screen.getAllByRole("button", { name: /lock/i }).length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: /unlock|reopen|release/i })).toBeNull();
    expect(screen.queryByRole("link", { name: /unlock|reopen|release/i })).toBeNull();
  });

  it("[CGNZ101-C-0007] with no entries the shared empty frame points to Record entry", async () => {
    serve({ roles: ["Reader"], own: [] });
    open();
    const frame = await screen.findByTestId("empty-frame");
    expect(frame.textContent).toContain("No entries yet");
    expect(
      within(frame)
        .getByRole("link", { name: /record/i })
        .getAttribute("href"),
    ).toBe("/record-time-entry");
  });
});
