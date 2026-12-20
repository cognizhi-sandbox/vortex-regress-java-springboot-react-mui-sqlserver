import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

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
    serve({ roles: ["Reader"], own: SAMPLE, entriesFail: 2 });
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
    const spy = serve({ roles: ["Reader"], own: SAMPLE, entriesFail: 2 });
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

function mediaQuery(matches: boolean) {
  vi.stubGlobal(
    "matchMedia",
    (query: string): MediaQueryList => ({
      matches,
      media: query,
      addEventListener: vi.fn<() => void>(),
      removeEventListener: vi.fn<() => void>(),
      addListener: vi.fn<() => void>(),
      removeListener: vi.fn<() => void>(),
      dispatchEvent: vi.fn<() => boolean>(),
      onchange: null,
    }),
  );
}

const chartLabel = () =>
  screen.getByRole("img", { name: /hours per day/i }).getAttribute("aria-label");

describe("ReviewEntriesPage: what is shown", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("writes the chart's text alternative for the last four weeks, summing a day's rows", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 20, 12, 0, 0));
    serve({
      roles: ["Reader"],
      own: SAMPLE,
      days: totals(
        [
          { date: "2026-12-18", totalHours: 3 },
          { date: "2026-12-18", totalHours: 4 },
          { date: "2026-12-01", totalHours: 1 },
        ],
        {
          holidays: [
            { date: "2026-12-18", name: "Founders Day" },
            { date: "2026-12-25", name: "Christmas Day" },
          ],
        },
      ),
    });
    open();
    await waitFor(() => {
      expect(chartLabel()).toContain("18 Dec");
    });
    expect(chartLabel()).toBe(
      "Hours per day. Bar chart of total hours per day, 23 Nov – 20 Dec 2026. 1 Dec: 1 hour; 18 Dec: 7 hours, public holiday (Founders Day); 25 Dec: public holiday (Christmas Day).",
    );
    expect(screen.getByText("Public holiday (GB)")).toBeDefined();
    expect(screen.getByText("Total hours")).toBeDefined();
    expect(screen.getByText("23 Nov – 20 Dec 2026")).toBeDefined();
    expect(screen.getByRole("heading", { level: 2, name: "Hours per day" })).toBeDefined();
  });

  it("says no hours are recorded when the view has no days", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 20, 12, 0, 0));
    serve({ roles: ["Reader"], own: SAMPLE });
    open();
    await screen.findByRole("img", { name: /hours per day/i });
    expect(chartLabel()).toBe(
      "Hours per day. Bar chart of total hours per day, 23 Nov – 20 Dec 2026. No hours recorded.",
    );
  });

  it("marks only the holidays inside the chart's range", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 20, 12, 0, 0));
    serve({
      roles: ["Reader"],
      own: SAMPLE,
      days: totals([{ date: "2026-12-18", totalHours: 7 }], {
        holidays: [
          { date: "2026-12-10", name: "Inside Day" },
          { date: "2027-02-01", name: "Outside Day" },
        ],
      }),
    });
    open();
    const marks = await screen.findByTestId("holiday-marks");
    await waitFor(() => {
      expect(marks.textContent).toContain("Inside Day");
    });
    expect(marks.textContent).not.toContain("Outside Day");
    expect(marks.querySelectorAll("rect")).toHaveLength(1);
    expect(marks.querySelectorAll("line")).toHaveLength(1);
  });

  it("names everyone in the chart, the table and the description when an Admin switches it on", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 20, 12, 0, 0));
    serve({
      roles: ["Admin"],
      own: SAMPLE,
      all: [row(9, "2026-12-18", 4, "x", "tomas")],
      days: totals([{ date: "2026-12-18", totalHours: 7 }]),
    });
    open();
    expect(
      await screen.findByText("Your time entries, newest first, and your hours per day."),
    ).toBeDefined();
    expect(await screen.findByRole("heading", { level: 2, name: "Your entries" })).toBeDefined();
    expect((await screen.findByRole("grid")).getAttribute("aria-label")).toBe("Your entries");
    fireEvent.click(screen.getByLabelText(/^everyone's entries$/i));
    await screen.findByText("Everyone’s time entries, newest first, and hours per day.");
    expect(
      screen.getByRole("heading", { level: 2, name: "Hours per day — everyone" }),
    ).toBeDefined();
    expect(screen.getByRole("heading", { level: 2, name: "Everyone’s entries" })).toBeDefined();
    expect(screen.getByRole("grid").getAttribute("aria-label")).toBe("Everyone’s entries");
    await waitFor(() => {
      expect(chartLabel()).toContain("Bar chart of everyone's total hours per day");
    });
    fireEvent.click(screen.getByLabelText(/^everyone's entries$/i));
    await waitFor(() => {
      expect(screen.getByRole("grid").getAttribute("aria-label")).toBe("Your entries");
    });
  });

  it("shows the owner's initials, a dash-free hours cell and the note or 'No note'", async () => {
    serve({
      roles: ["Admin"],
      own: SAMPLE,
      all: [row(1, "2026-12-16", 7.75, "Incident review"), row(2, "2026-12-18", 4, null)],
    });
    open();
    fireEvent.click(await screen.findByLabelText(/^everyone's entries$/i));
    await screen.findByRole("columnheader", { name: /owner/i });
    await waitFor(() => {
      expect(bodyRows()).toHaveLength(2);
    });
    const first = bodyRows()[0]!;
    expect(first.textContent).toContain("PS");
    expect(first.textContent).toContain("Priya Shah");
    expect(first.textContent).toContain("4.00");
    expect(first.textContent).toContain("No note");
    const second = bodyRows()[1]!;
    expect(second.textContent).toContain("7.75");
    expect(second.querySelector("[title='Incident review']")).not.toBeNull();
    expect(screen.getByRole("columnheader", { name: /date/i })).toBeDefined();
    expect(screen.getByRole("columnheader", { name: /note/i })).toBeDefined();
  });

  it("writes the full date on a wide screen and the short one on a narrow screen", async () => {
    mediaQuery(true);
    serve({ roles: ["Reader"], own: SAMPLE });
    const wide = open();
    await waitFor(() => {
      expect(bodyRows()[0]?.textContent).toContain("Fri 18 Dec 2026");
    });
    expect(screen.getByText("Newest first · select a column heading to sort")).toBeDefined();
    wide.unmount();
    mediaQuery(false);
    open();
    await waitFor(() => {
      expect(bodyRows()[0]?.textContent).toContain("Fri 18 Dec");
    });
    expect(bodyRows()[0]?.textContent).not.toContain("2026");
    expect(screen.getByText("Newest first · tap a heading to sort")).toBeDefined();
  });

  it("shows the loading state while the data loads", () => {
    vi.spyOn(api, "fetchMe").mockReturnValue(new Promise(() => undefined));
    vi.spyOn(api, "apiFetch").mockReturnValue(new Promise(() => undefined));
    open();
    expect(screen.getByRole("progressbar", { name: "Loading your entries" })).toBeDefined();
    expect(screen.queryByRole("grid")).toBeNull();
  });

  it("shows the empty state's words and links Record entry in the header too", async () => {
    serve({ roles: ["Reader"], own: [] });
    open();
    const frame = await screen.findByTestId("empty-frame");
    expect(frame.textContent).toContain(
      "Record the hours you worked on a date and they’ll appear here, newest first, with a chart of your hours per day.",
    );
    expect(screen.queryByRole("img", { name: /hours per day/i })).toBeNull();
    expect(screen.getAllByRole("link", { name: "Record entry" })).toHaveLength(2);
    expect(screen.getByRole("region", { name: "Your entries" })).toBeDefined();
  });

  it("keeps the admin controls and names the scope when an Admin has no entries", async () => {
    serve({ roles: ["Admin"], own: [] });
    open();
    await screen.findByTestId("empty-frame");
    expect(screen.getByRole("region", { name: "Admin controls" })).toBeDefined();
    fireEvent.click(screen.getByLabelText(/^everyone's entries$/i));
    await waitFor(() => {
      expect(screen.getByRole("region", { name: "Everyone’s entries" })).toBeDefined();
    });
  });

  it("explains the error without a request id and stays out of the sign-in prompt when signed in", async () => {
    vi.spyOn(api, "fetchMe").mockResolvedValue({ subject: "u1", name: "D", roles: ["Reader"] });
    vi.spyOn(api, "apiFetch").mockImplementation(() =>
      Promise.resolve(json({ title: "Forbidden" }, 403)),
    );
    open();
    const frame = await screen.findByTestId("error-frame");
    expect(frame.textContent).toContain(
      "We couldn't load your entries. Check your connection and try again.",
    );
    expect(frame.textContent).not.toContain("req-");
  });

  it("does not retry a refused request", async () => {
    vi.spyOn(api, "fetchMe").mockResolvedValue({ subject: "u1", name: "D", roles: ["Reader"] });
    const spy = vi
      .spyOn(api, "apiFetch")
      .mockImplementation(() => Promise.resolve(json({ title: "Forbidden" }, 403)));
    open();
    await screen.findByTestId("error-frame");
    expect(spy.mock.calls.filter(([p]) => p.startsWith("entries"))).toHaveLength(1);
  });

  it("retries a server failure once, then shows the page", async () => {
    const spy = serve({ roles: ["Reader"], own: SAMPLE, entriesFail: 1 });
    open();
    await waitFor(() => {
      expect(bodyRows()).toHaveLength(3);
    });
    expect(spy.mock.calls.filter(([p]) => p.startsWith("entries"))).toHaveLength(2);
  });
});

describe("ReviewEntriesPage: Admin controls", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("describes the switch and the lock date, which opens on today and cannot pass it", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 16, 12, 0, 0));
    serve({ roles: ["Admin"], own: SAMPLE });
    open();
    const date = await screen.findByLabelText<HTMLInputElement>("Lock a week");
    expect(date.value).toBe("2026-12-16");
    expect(date.max).toBe("2026-12-16");
    expect(screen.getByText("Week Mon 14 Dec – Sun 20 Dec 2026")).toBeDefined();
    expect(screen.getByText("Show all users’ entries and sum the chart")).toBeDefined();
    const toggle = screen.getByLabelText(/^everyone's entries$/i);
    expect(toggle.getAttribute("aria-describedby")).toBe("everyone-help");
    expect(date.getAttribute("aria-describedby")).toBe("lock-week-help");
    expect(document.getElementById("everyone-help")?.textContent).toBe(
      "Show all users’ entries and sum the chart",
    );
  });

  it("disables Lock week and asks for a date when the date is cleared", async () => {
    serve({ roles: ["Admin"], own: SAMPLE });
    open();
    const date = await screen.findByLabelText("Lock a week");
    const button = screen.getByRole("button", { name: "Lock week" });
    expect(button.hasAttribute("disabled")).toBe(false);
    fireEvent.change(date, { target: { value: "" } });
    expect(screen.getByText("Pick a date in the week")).toBeDefined();
    expect(button.hasAttribute("disabled")).toBe(true);
  });

  it("shows the week and the admin in the dialog and Cancel closes it without a request", async () => {
    const spy = serve({ roles: ["Admin"], own: SAMPLE });
    open();
    fireEvent.change(await screen.findByLabelText("Lock a week"), {
      target: { value: "2026-12-16" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Lock week" }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog.textContent).toContain("Mon 14 Dec – Sun 20 Dec 2026");
    expect(dialog.textContent).toContain("Locked by you, Daniel Okafor");
    expect(dialog.textContent).toContain(
      "No one will be able to add or change an entry dated in this week. A lock is final and can’t be undone.",
    );
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
    expect(spy.mock.calls.some(([p]) => p === "week-locks")).toBe(false);
  });

  it("confirms with who and when, and the confirmation can be dismissed", async () => {
    serve({ roles: ["Admin"], own: SAMPLE });
    open();
    fireEvent.change(await screen.findByLabelText("Lock a week"), {
      target: { value: "2026-12-16" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Lock week" }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Lock week" }));
    const done = (await screen.findByText("Week of 14–20 Dec 2026 locked.")).closest(
      '[role="status"]',
    )!;
    expect(done.textContent).toContain("Entries in this week can no longer be added or changed.");
    expect(done.textContent).toMatch(/on Sun 20 Dec 2026 at \d\d:\d\d/);
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    await waitFor(() => {
      expect(screen.queryByText("Week of 14–20 Dec 2026 locked.")).toBeNull();
    });
  });

  it("shows the refusal, closes the dialog, and the refusal can be dismissed", async () => {
    serve({
      roles: ["Admin"],
      own: SAMPLE,
      lock: () => json({ detail: "Not allowed today." }, 409),
    });
    open();
    fireEvent.change(await screen.findByLabelText("Lock a week"), {
      target: { value: "2026-12-16" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Lock week" }));
    fireEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", { name: "Lock week" }),
    );
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toContain("Not allowed today.");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
    });
    fireEvent.click(within(alert).getByRole("button", { name: "Dismiss" }));
    await waitFor(() => {
      expect(screen.queryByRole("alert")).toBeNull();
    });
  });

  it("clears an earlier refusal when a later lock succeeds", async () => {
    let calls = 0;
    serve({
      roles: ["Admin"],
      own: SAMPLE,
      lock: () => {
        calls += 1;
        return calls === 1
          ? json({ detail: "First refusal." }, 409)
          : json(
              { weekStart: "2026-12-14", lockedBy: "u1", lockedAt: "2026-12-20T14:32:00Z" },
              201,
            );
      },
    });
    open();
    fireEvent.change(await screen.findByLabelText("Lock a week"), {
      target: { value: "2026-12-16" },
    });
    for (let i = 0; i < 2; i += 1) {
      fireEvent.click(screen.getByRole("button", { name: "Lock week" }));
      const dialog = await screen.findByRole("dialog");
      fireEvent.click(within(dialog).getByRole("button", { name: "Lock week" }));
      if (i === 0) await screen.findByText("First refusal.");
      await waitFor(() => {
        expect(screen.queryByRole("dialog")).toBeNull();
      });
    }
    await screen.findByText("Week of 14–20 Dec 2026 locked.");
    expect(screen.queryByText("First refusal.")).toBeNull();
  });

  it("resets to the first page when the switch changes", async () => {
    const spy = serve({ roles: ["Admin"], own: SAMPLE });
    open();
    fireEvent.click(await screen.findByLabelText(/^everyone's entries$/i));
    await waitFor(() => {
      expect(spy.mock.calls.some(([p]) => p === "entries?scope=all&page=0&size=100")).toBe(true);
    });
  });
});
