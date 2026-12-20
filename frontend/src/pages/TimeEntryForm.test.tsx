import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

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

const iso = (d: Date) =>
  `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const today = () => iso(new Date());
const tomorrow = () => iso(new Date(Date.now() + 86_400_000));

function renderForm() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  const router = createMemoryRouter(
    [
      { path: "/record-time-entry", element: <TimeEntryForm /> },
      { path: "/review-entries", element: <p>Entries page</p> },
    ],
    { initialEntries: ["/record-time-entry"] },
  );
  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

const fill = (label: RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const save = () => fireEvent.click(screen.getByRole("button", { name: "Save" }));

describe("TimeEntryForm", () => {
  it("[CGNZ101-C-0026] shows Date, Hours and Note fields and a Save button", () => {
    renderForm();
    expect(screen.getByRole("heading", { level: 1, name: "Record a time entry" })).toBeDefined();
    expect(screen.getByLabelText(/^date/i)).toBeDefined();
    expect(screen.getByLabelText(/^hours/i)).toBeDefined();
    expect(screen.getByLabelText(/^note/i)).toBeDefined();
    expect(screen.getByRole("button", { name: "Save" })).toBeDefined();
  });

  it("[CGNZ101-C-0023] refuses 24.5 hours in the browser and sends nothing", async () => {
    const spy = vi.spyOn(api, "apiFetch");
    renderForm();
    fill(/^date/i, today());
    fill(/^hours/i, "24.5");
    save();
    expect(await screen.findAllByText(/hours must be 24 or less/i)).not.toHaveLength(0);
    expect(screen.getByLabelText(/^hours/i).getAttribute("aria-invalid")).toBe("true");
    expect(spy).not.toHaveBeenCalled();
  });

  it("[CGNZ101-C-0023] refuses zero hours and three decimals", async () => {
    const spy = vi.spyOn(api, "apiFetch");
    renderForm();
    fill(/^date/i, today());
    fill(/^hours/i, "0");
    save();
    expect(await screen.findAllByText(/more than 0/i)).not.toHaveLength(0);
    fill(/^hours/i, "1.234");
    save();
    expect(await screen.findAllByText(/two decimals/i)).not.toHaveLength(0);
    expect(spy).not.toHaveBeenCalled();
  });

  it("[CGNZ101-C-0024] refuses tomorrow's date and sends nothing", async () => {
    const spy = vi.spyOn(api, "apiFetch");
    renderForm();
    fill(/^date/i, tomorrow());
    fill(/^hours/i, "2");
    save();
    expect(await screen.findAllByText(/can't be in the future/i)).not.toHaveLength(0);
    expect(screen.getByLabelText(/^date/i).getAttribute("aria-invalid")).toBe("true");
    expect(spy).not.toHaveBeenCalled();
  });

  it("[CGNZ101-C-0029] refuses a note over 500 characters after tidying", async () => {
    const spy = vi.spyOn(api, "apiFetch");
    renderForm();
    fill(/^date/i, today());
    fill(/^hours/i, "2");
    fill(/^note/i, "x".repeat(501));
    save();
    expect(await screen.findAllByText(/500 characters or fewer/i)).not.toHaveLength(0);
    expect(spy).not.toHaveBeenCalled();
  });

  it("[CGNZ101-C-0028] [CGNZ101-C-0027] saves a valid entry with an idempotency key and goes to the entries", async () => {
    const spy = vi
      .spyOn(api, "apiFetch")
      .mockResolvedValue(
        Response.json({ id: 1, date: today(), hours: 6.5, note: "n" }, { status: 201 }),
      );
    renderForm();
    fill(/^date/i, today());
    fill(/^hours/i, "6.5");
    save();
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(1);
    });
    const [path, init] = spy.mock.calls[0]!;
    expect(path).toBe("time-entries");
    expect(new Headers(init?.headers).get("Idempotency-Key")).toBeTruthy();
    expect(await screen.findByText("Entries page")).toBeDefined();
  });

  it("[CGNZ101-C-0033] shows a locked-week refusal on the form and keeps the key for a retry", async () => {
    const spy = vi
      .spyOn(api, "apiFetch")
      .mockResolvedValue(
        Response.json(
          { title: "Week locked", detail: "This week is locked.", requestId: "req-9" },
          { status: 422 },
        ),
      );
    renderForm();
    fill(/^date/i, today());
    fill(/^hours/i, "2");
    save();
    expect(await screen.findByRole("alert")).toBeDefined();
    expect(screen.getByText(/this week is locked/i)).toBeDefined();
    expect(screen.getByText(/req-9/)).toBeDefined();
    expect(screen.getByLabelText(/^date/i).getAttribute("aria-invalid")).toBe("true");
    save();
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(2);
    });
    const key = (i: number) => new Headers(spy.mock.calls[i]![1]?.headers).get("Idempotency-Key");
    expect(key(1)).toBe(key(0));
  });
});
