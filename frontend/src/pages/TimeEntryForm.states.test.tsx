import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as api from "../lib/api";
import { TimeEntryForm } from "./TimeEntryForm";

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

function renderForm() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  const router = createMemoryRouter(
    [
      { path: "/record-time-entry", element: <TimeEntryForm /> },
      { path: "/review-entries", element: <p>Entries page</p> },
      { path: "/", element: <p>Landing page</p> },
    ],
    { initialEntries: ["/record-time-entry"] },
  );
  const view = render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { ...view, router };
}

const field = (label: RegExp) => screen.getByLabelText(label);
const fill = (label: RegExp, value: string) => {
  fireEvent.change(field(label), { target: { value } });
};
const save = () => {
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
};
const bodyOf = (init: RequestInit | undefined): unknown =>
  JSON.parse(typeof init?.body === "string" ? init.body : "null");
const keyOf = (spy: { mock: { calls: [string, RequestInit?][] } }, i: number) =>
  new Headers(spy.mock.calls[i]![1]?.headers).get("Idempotency-Key");
const created = () =>
  Response.json({ id: 1, date: "2026-12-18", hours: 1, note: null }, { status: 201 });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 20, 12, 0, 0));
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("TimeEntryForm page", () => {
  it("opens with today's date, empty hours and note, hints and the help panel", () => {
    renderForm();
    const date = field(/^date/i);
    expect(date).toHaveProperty("value", "2026-12-20");
    expect(date.getAttribute("max")).toBe("2026-12-20");
    expect(date.getAttribute("type")).toBe("date");
    expect(field(/^hours/i)).toHaveProperty("value", "");
    expect(field(/^note/i)).toHaveProperty("value", "");
    expect(field(/^hours/i).getAttribute("inputmode")).toBe("decimal");
    expect(field(/^date/i).getAttribute("aria-describedby")).toBe("h-date");
    expect(field(/^hours/i).getAttribute("aria-describedby")).toBe("h-hours");
    expect(field(/^note/i).getAttribute("aria-describedby")).toBe("h-note");
    expect(field(/^date/i).getAttribute("aria-invalid")).toBeNull();
    expect(field(/^hours/i).getAttribute("aria-invalid")).toBeNull();
    expect(field(/^note/i).getAttribute("aria-invalid")).toBeNull();
    expect(screen.getByText("Today or earlier")).toBeDefined();
    expect(
      screen.getByText("More than 0, up to 24 — two decimals at most, e.g. 7.25"),
    ).toBeDefined();
    expect(screen.getByText("Extra spaces are tidied when it's saved")).toBeDefined();
    expect(screen.getByText("0 / 500")).toBeDefined();
    expect(screen.getByText("(optional)")).toBeDefined();
    expect(screen.getByText("h")).toBeDefined();
    expect(screen.getByText("New entry")).toBeDefined();
    expect(screen.getByText("Saved under your sign-in")).toBeDefined();
    expect(screen.getByText("What counts as an entry")).toBeDefined();
    expect(
      screen.getByText("Any day up to today. Days in a locked week are closed."),
    ).toBeDefined();
    expect(
      screen.getByText("More than 0 and up to 24 per entry. Several entries on one day are fine."),
    ).toBeDefined();
    expect(screen.getByText("Optional, up to 500 characters.")).toBeDefined();
    expect(
      screen.getByText("Log the hours you worked on a date, with a short note."),
    ).toBeDefined();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("links Cancel and Home to the landing page and View my entries to the entries page", () => {
    renderForm();
    expect(screen.getByRole("link", { name: "Cancel" }).getAttribute("href")).toBe("/");
    expect(screen.getByText("Home").closest("a")?.getAttribute("href")).toBe("/");
    expect(screen.getByRole("link", { name: "View my entries" }).getAttribute("href")).toBe(
      "/review-entries",
    );
  });

  it("counts the tidied note's characters", () => {
    renderForm();
    fill(/^note/i, "  a   b  ");
    expect(screen.getByText("3 / 500")).toBeDefined();
  });

  it("lists every wrong field in a summary with a link to each and a short reason", async () => {
    const spy = vi.spyOn(api, "apiFetch");
    renderForm();
    fill(/^date/i, "2026-12-21");
    fill(/^hours/i, "24.5");
    fill(/^note/i, "x".repeat(501));
    save();
    expect(await screen.findByText("Fix 3 fields to save this entry")).toBeDefined();
    const summary = screen.getByRole("alert");
    const items = within(summary).getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual([
      "Date can't be in the future",
      "Hours must be 24 or less",
      "Note is 1 character over the limit",
    ]);
    const links = within(summary).getAllByRole("link");
    expect(links.map((l) => l.getAttribute("href"))).toEqual(["#f-date", "#f-hours", "#f-note"]);
    expect(links.map((l) => l.textContent)).toEqual(["Date", "Hours", "Note"]);
    expect(
      screen.getByText("Date can't be in the future. Pick today or an earlier day."),
    ).toBeDefined();
    expect(screen.getByText("Hours must be 24 or less.")).toBeDefined();
    expect(screen.getByText("Note must be 500 characters or fewer.")).toBeDefined();
    expect(field(/^note/i).getAttribute("aria-invalid")).toBe("true");
    expect(screen.queryByText("Today or earlier")).toBeNull();
    expect(spy).not.toHaveBeenCalled();
  });

  it("says 'characters' for a note several over and 'field' for a single wrong field", async () => {
    renderForm();
    fill(/^hours/i, "2");
    fill(/^note/i, "x".repeat(503));
    save();
    expect(await screen.findByText("Fix 1 field to save this entry")).toBeDefined();
    expect(within(screen.getByRole("alert")).getByRole("listitem").textContent).toBe(
      "Note is 3 characters over the limit",
    );
    expect(screen.getByText("503 / 500")).toBeDefined();
  });

  it("explains an empty date, empty hours and hours in the wrong shape", async () => {
    renderForm();
    fill(/^date/i, "");
    fill(/^hours/i, "");
    save();
    expect(await screen.findByText("Enter the date you worked.")).toBeDefined();
    const items = within(screen.getByRole("alert")).getAllByRole("listitem");
    expect(items[0]!.textContent).toBe("Date enter the date you worked");
    expect(items[1]!.textContent).toBe(
      "Hours enter hours as a number with up to two decimals, e.g",
    );
    fill(/^hours/i, "100");
    save();
    await waitFor(() => {
      expect(screen.getAllByText(/two decimals, e\.g\. 7\.25\./).length).toBeGreaterThan(0);
    });
    fill(/^hours/i, "abc");
    save();
    await waitFor(() => {
      expect(screen.getAllByText(/two decimals, e\.g\. 7\.25\./).length).toBeGreaterThan(0);
    });
  });

  it("asks for more than 0 hours", async () => {
    renderForm();
    fill(/^hours/i, "0.00");
    save();
    expect(await screen.findByText("Hours must be more than 0.")).toBeDefined();
    expect(within(screen.getByRole("alert")).getAllByRole("listitem")[0]!.textContent).toBe(
      "Hours must be more than 0",
    );
  });

  it.each([
    ["24", 24],
    ["0.01", 0.01],
    ["7.25", 7.25],
    [" 8 ", 8],
  ])("accepts %s hours and sends the number %s", async (typed, sent) => {
    const spy = vi.spyOn(api, "apiFetch").mockResolvedValue(created());
    renderForm();
    fill(/^hours/i, typed);
    save();
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(1);
    });
    expect(bodyOf(spy.mock.calls[0]![1])).toEqual({ date: "2026-12-20", hours: sent });
  });

  it("rejects 24.01 hours", async () => {
    const spy = vi.spyOn(api, "apiFetch");
    renderForm();
    fill(/^hours/i, "24.01");
    save();
    expect(await screen.findAllByText("Hours must be 24 or less.")).not.toHaveLength(0);
    expect(spy).not.toHaveBeenCalled();
  });

  it("accepts today and a note of exactly 500 characters once tidied, and sends the note", async () => {
    const spy = vi.spyOn(api, "apiFetch").mockResolvedValue(created());
    renderForm();
    const note = `  ${"y".repeat(250)}   ${"z".repeat(249)}  `;
    fill(/^hours/i, "3");
    fill(/^note/i, note);
    expect(screen.getByText("500 / 500")).toBeDefined();
    save();
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(1);
    });
    expect(bodyOf(spy.mock.calls[0]![1])).toEqual({ date: "2026-12-20", hours: 3, note });
  });

  it("goes to the entries page after a good save", async () => {
    vi.spyOn(api, "apiFetch").mockResolvedValue(created());
    const { router } = renderForm();
    fill(/^hours/i, "3");
    save();
    expect(await screen.findByText("Entries page")).toBeDefined();
    expect(router.state.location.pathname).toBe("/review-entries");
  });

  it("disables Save while the entry is being sent", async () => {
    let finish: (r: Response) => void = () => undefined;
    vi.spyOn(api, "apiFetch").mockReturnValue(
      new Promise<Response>((ok) => {
        finish = ok;
      }),
    );
    renderForm();
    fill(/^hours/i, "3");
    save();
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Save/ })).toHaveProperty("disabled", true);
    });
    finish(created());
    expect(await screen.findByText("Entries page")).toBeDefined();
  });

  it("shows the locked week in full, in the alert and under the date", async () => {
    vi.spyOn(api, "apiFetch").mockResolvedValue(
      Response.json(
        { title: "Week locked", detail: "This week is locked.", requestId: "req-7" },
        { status: 422 },
      ),
    );
    renderForm();
    fill(/^date/i, "2026-12-13");
    fill(/^hours/i, "6");
    save();
    expect(await screen.findByText("This week is locked")).toBeDefined();
    expect(
      screen.getByText(
        "Entries dated Monday 7 December to Sunday 13 December 2026 can't be added or changed. Your entry wasn't saved — change the date to an open week, or ask your Time entries Admin.",
      ),
    ).toBeDefined();
    expect(
      screen.getByText(
        "This date is in a locked week (Mon 7 Dec – Sun 13 Dec 2026). Pick a date in an open week.",
      ),
    ).toBeDefined();
    expect(screen.getByText("Reference: req-7")).toBeDefined();
    expect(screen.queryByText("Your entry wasn't saved")).toBeNull();
    expect(field(/^date/i).getAttribute("aria-invalid")).toBe("true");
    expect(field(/^hours/i).getAttribute("aria-invalid")).toBeNull();
  });

  it("starts the locked week on the Monday for a Monday date and spans into the next year", async () => {
    vi.setSystemTime(new Date(2027, 0, 10, 12, 0, 0));
    vi.spyOn(api, "apiFetch").mockResolvedValue(
      Response.json({ title: "Week locked", detail: "Locked." }, { status: 422 }),
    );
    renderForm();
    fill(/^date/i, "2026-12-28");
    fill(/^hours/i, "6");
    save();
    expect(
      await screen.findByText(/^Entries dated Monday 28 December to Sunday 3 January 2027 /),
    ).toBeDefined();
    expect(screen.getByText(/\(Mon 28 Dec – Sun 3 Jan 2027\)/)).toBeDefined();
    expect(screen.queryByText(/Reference:/)).toBeNull();
  });

  it("shows another refusal with the server's message and reference, not the locked alert", async () => {
    vi.spyOn(api, "apiFetch").mockResolvedValue(
      Response.json(
        { title: "Bad thing", detail: "Something specific.", requestId: "req-3" },
        { status: 400 },
      ),
    );
    renderForm();
    fill(/^hours/i, "6");
    save();
    expect(await screen.findByText("Your entry wasn't saved")).toBeDefined();
    expect(screen.getByText("Something specific.", { exact: false })).toBeDefined();
    expect(screen.getByText("Reference: req-3")).toBeDefined();
    expect(screen.queryByText("This week is locked")).toBeNull();
    expect(field(/^date/i).getAttribute("aria-invalid")).toBeNull();
  });

  it("treats a 422 with another title as an ordinary refusal and omits a missing reference", async () => {
    vi.spyOn(api, "apiFetch").mockResolvedValue(
      Response.json({ title: "Other", detail: "Not locked." }, { status: 422 }),
    );
    renderForm();
    fill(/^hours/i, "6");
    save();
    expect(await screen.findByText("Your entry wasn't saved")).toBeDefined();
    expect(screen.queryByText("This week is locked")).toBeNull();
    expect(screen.queryByText(/Reference:/)).toBeNull();
  });

  it("treats a 'Week locked' title on another status as an ordinary refusal", async () => {
    vi.spyOn(api, "apiFetch").mockResolvedValue(
      Response.json({ title: "Week locked", detail: "Odd." }, { status: 409 }),
    );
    renderForm();
    fill(/^hours/i, "6");
    save();
    expect(await screen.findByText("Your entry wasn't saved")).toBeDefined();
    expect(screen.queryByText("This week is locked")).toBeNull();
  });

  it("asks to check the connection when no answer came", async () => {
    vi.spyOn(api, "apiFetch").mockRejectedValue(new TypeError("network"));
    renderForm();
    fill(/^hours/i, "6");
    save();
    expect(
      await screen.findByText("Your entry wasn't saved. Check your connection and try again."),
    ).toBeDefined();
    expect(screen.queryByText("This week is locked")).toBeNull();
  });

  it("keeps the idempotency key for the same values and changes it when the values change", async () => {
    const spy = vi
      .spyOn(api, "apiFetch")
      .mockResolvedValue(Response.json({ title: "x", detail: "no" }, { status: 500 }));
    renderForm();
    fill(/^hours/i, "6");
    save();
    await screen.findByText("Your entry wasn't saved");
    save();
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(2);
    });
    expect(keyOf(spy, 1)).toBe(keyOf(spy, 0));
    fill(/^hours/i, "7");
    save();
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(3);
    });
    expect(keyOf(spy, 2)).not.toBe(keyOf(spy, 0));
  });

  it("uses a generated key when the browser has no randomUUID", async () => {
    vi.stubGlobal("crypto", {});
    const spy = vi.spyOn(api, "apiFetch").mockResolvedValue(created());
    renderForm();
    fill(/^hours/i, "6");
    save();
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(1);
    });
    expect(keyOf(spy, 0)).toMatch(/^k-\d+-\d+$/);
  });

  it("uses a random UUID key when the browser has one", async () => {
    const spy = vi.spyOn(api, "apiFetch").mockResolvedValue(created());
    renderForm();
    fill(/^hours/i, "6");
    save();
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(1);
    });
    expect(keyOf(spy, 0)).toMatch(/^[0-9a-f-]{36}$/);
  });
});
