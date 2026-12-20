import { describe, expect, it, vi } from "vitest";

import * as api from "./api";
import { createTimeEntry } from "./timeEntries";

function bodyOf(init: RequestInit | undefined): string {
  return typeof init?.body === "string" ? init.body : "";
}

describe("createTimeEntry", () => {
  it("[CGNZ101-C-0027] posts the values with the idempotency key through apiFetch", async () => {
    const spy = vi
      .spyOn(api, "apiFetch")
      .mockResolvedValue(
        Response.json({ id: 5, date: "2026-12-18", hours: 7.5, note: "x" }, { status: 201 }),
      );
    const saved = await createTimeEntry({ date: "2026-12-18", hours: "7.5", note: " x " }, "key-1");
    expect(saved.id).toBe(5);
    const [path, init] = spy.mock.calls[0]!;
    expect(path).toBe("time-entries");
    expect(init?.method).toBe("POST");
    expect(new Headers(init?.headers).get("Idempotency-Key")).toBe("key-1");
    expect(JSON.parse(bodyOf(init))).toEqual({ date: "2026-12-18", hours: 7.5, note: " x " });
  });

  it("[CGNZ101-C-0028] leaves the note out when it is empty", async () => {
    const spy = vi
      .spyOn(api, "apiFetch")
      .mockResolvedValue(Response.json({ id: 1, date: "2026-12-18", hours: 1 }, { status: 201 }));
    await createTimeEntry({ date: "2026-12-18", hours: "1", note: "  " }, "k");
    expect(JSON.parse(bodyOf(spy.mock.calls[0]![1]))).toEqual({
      date: "2026-12-18",
      hours: 1,
    });
  });

  it("[CGNZ101-C-0033] raises an ApiError carrying the server's message and status", async () => {
    vi.spyOn(api, "apiFetch").mockResolvedValue(
      Response.json(
        { title: "Week locked", detail: "This week is locked.", requestId: "req-1" },
        { status: 422 },
      ),
    );
    await expect(
      createTimeEntry({ date: "2026-12-18", hours: "1", note: "" }, "k"),
    ).rejects.toMatchObject({ status: 422, message: "This week is locked." });
  });
});
