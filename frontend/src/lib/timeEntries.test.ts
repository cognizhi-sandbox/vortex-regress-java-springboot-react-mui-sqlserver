import { describe, expect, it, vi } from "vitest";

import * as api from "./api";
import { createTimeEntry, tidyNote } from "./timeEntries";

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

describe("tidyNote", () => {
  it("trims both ends and collapses runs of spaces to one", () => {
    expect(tidyNote("  worked   on  x ")).toBe("worked on x");
    expect(tidyNote("a b")).toBe("a b");
    expect(tidyNote("a  b")).toBe("a b");
    expect(tidyNote("   ")).toBe("");
  });
});

describe("createTimeEntry failures", () => {
  it("falls back to a message with the HTTP status when the answer holds no detail", async () => {
    vi.spyOn(api, "apiFetch").mockResolvedValue(new Response("not json", { status: 502 }));
    await expect(
      createTimeEntry({ date: "2026-12-18", hours: "1", note: "" }, "k"),
    ).rejects.toMatchObject({
      status: 502,
      message: "The entry could not be saved (HTTP 502).",
      title: undefined,
      requestId: undefined,
    });
  });

  it("falls back the same way when the problem has the wrong shape", async () => {
    vi.spyOn(api, "apiFetch").mockResolvedValue(Response.json({ title: 5 }, { status: 500 }));
    await expect(
      createTimeEntry({ date: "2026-12-18", hours: "1", note: "" }, "k"),
    ).rejects.toMatchObject({ status: 500, message: "The entry could not be saved (HTTP 500)." });
  });

  it("carries the title and request id", async () => {
    vi.spyOn(api, "apiFetch").mockResolvedValue(
      Response.json({ title: "T", detail: "D", requestId: "r-1" }, { status: 400 }),
    );
    await expect(
      createTimeEntry({ date: "2026-12-18", hours: "1", note: "" }, "k"),
    ).rejects.toMatchObject({ status: 400, message: "D", title: "T", requestId: "r-1" });
  });

  it("sends the JSON content type and a null note as no note", async () => {
    const spy = vi
      .spyOn(api, "apiFetch")
      .mockResolvedValue(
        Response.json({ id: 2, date: "2026-12-18", hours: 1, note: null }, { status: 201 }),
      );
    const saved = await createTimeEntry({ date: "2026-12-18", hours: "1", note: "" }, "k");
    expect(saved.note).toBeNull();
    expect(new Headers(spy.mock.calls[0]![1]?.headers).get("Content-Type")).toBe(
      "application/json",
    );
  });

  it("refuses an answer that is not an entry", async () => {
    vi.spyOn(api, "apiFetch").mockResolvedValue(Response.json({ id: "x" }, { status: 201 }));
    await expect(
      createTimeEntry({ date: "2026-12-18", hours: "1", note: "" }, "k"),
    ).rejects.toThrow(/./);
  });
});
