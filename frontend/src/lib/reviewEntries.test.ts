import { afterEach, describe, expect, it, vi } from "vitest";

import * as api from "./api";
import {
  addDays,
  CHART_DAYS,
  dayWithWeekday,
  fetchDailyTotals,
  fetchEntries,
  fullDay,
  hoursText,
  lockWeek,
  rangeLabel,
  shortDay,
  stamp,
  todayLocal,
  weekOf,
  weekRange,
  weekTitle,
} from "./reviewEntries";

describe("review entries dates", () => {
  it("[CGNZ101-C-0014] the week of a Wednesday runs from its Monday to its Sunday", () => {
    expect(weekOf("2026-12-16")).toEqual({ monday: "2026-12-14", sunday: "2026-12-20" });
    expect(weekOf("2026-12-14").monday).toBe("2026-12-14");
    expect(weekOf("2026-12-20").monday).toBe("2026-12-14");
  });

  it("[CGNZ101-C-0014] names a week by its days, and across a month or year end", () => {
    expect(weekRange("2026-12-16")).toBe("Mon 14 Dec – Sun 20 Dec 2026");
    expect(weekTitle("2026-12-16")).toBe("14–20 Dec 2026");
    expect(weekTitle("2026-11-26")).toBe("23–29 Nov 2026");
    expect(weekTitle("2026-12-02")).toBe("30 Nov – 6 Dec 2026");
    expect(weekTitle("2026-12-30")).toBe("28 Dec 2026 – 3 Jan 2027");
  });

  it("formats days and ranges without a time zone", () => {
    expect(fullDay("2026-12-18")).toBe("Fri 18 Dec 2026");
    expect(dayWithWeekday("2026-12-18")).toBe("Fri 18 Dec");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(rangeLabel("2026-11-23", "2026-12-20")).toBe("23 Nov – 20 Dec 2026");
    expect(rangeLabel("2026-12-23", "2027-01-19")).toBe("23 Dec 2026 – 19 Jan 2027");
  });

  it("[CGNZ101-C-0017] writes hours in words", () => {
    expect(hoursText(7)).toBe("7 hours");
    expect(hoursText(1)).toBe("1 hour");
    expect(hoursText(7.5)).toBe("7.5 hours");
  });
});

describe("review entries API calls", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetchEntries asks for the scope, page and size and parses the page", async () => {
    const spy = vi.spyOn(api, "apiFetch").mockResolvedValue(
      Response.json({
        content: [{ id: 1, owner: "u", ownerName: "U", date: "2026-12-18", hours: 2, note: null }],
        totalElements: 1,
      }),
    );
    const page = await fetchEntries("all", 2, 25);
    expect(spy.mock.calls[0]![0]).toBe("entries?scope=all&page=2&size=25");
    expect(page.content[0]!.hours).toBe(2);
    expect(page.page).toBe(0);
    expect(page.size).toBe(0);
    expect(page.totalPages).toBe(0);
  });

  it("fetchEntries raises the server's detail, else a message with the status", async () => {
    vi.spyOn(api, "apiFetch").mockResolvedValueOnce(
      Response.json({ title: "T", detail: "Nope.", requestId: "r1" }, { status: 403 }),
    );
    await expect(fetchEntries("own", 0, 1)).rejects.toMatchObject({
      status: 403,
      message: "Nope.",
      title: "T",
      requestId: "r1",
    });
    vi.spyOn(api, "apiFetch").mockResolvedValueOnce(new Response("not json", { status: 500 }));
    await expect(fetchEntries("own", 0, 1)).rejects.toMatchObject({
      status: 500,
      message: "The entries could not be loaded (HTTP 500).",
    });
  });

  it("fetchDailyTotals asks for the range and defaults the optional fields", async () => {
    const spy = vi
      .spyOn(api, "apiFetch")
      .mockResolvedValue(Response.json({ content: [{ date: "2026-12-18", totalHours: 7 }] }));
    const totals = await fetchDailyTotals("own", "2026-11-23", "2026-12-20");
    expect(spy.mock.calls[0]![0]).toBe(
      "daily-totals?scope=own&from=2026-11-23&to=2026-12-20&size=100",
    );
    expect(totals.holidays).toEqual([]);
    expect(totals.holidaysAvailable).toBe(true);
    expect(totals.country).toBe("");
  });

  it("fetchDailyTotals names what failed", async () => {
    vi.spyOn(api, "apiFetch").mockResolvedValue(new Response("{}", { status: 502 }));
    await expect(fetchDailyTotals("own", "a", "b")).rejects.toMatchObject({
      status: 502,
      message: "The daily totals could not be loaded (HTTP 502).",
    });
  });

  it("lockWeek posts the date as JSON and parses the lock", async () => {
    const spy = vi.spyOn(api, "apiFetch").mockResolvedValue(
      Response.json({
        weekStart: "2026-12-14",
        lockedBy: "u1",
        lockedAt: "2026-12-20T14:32:00Z",
      }),
    );
    const lock = await lockWeek("2026-12-16");
    const [path, init] = spy.mock.calls[0]!;
    expect(path).toBe("week-locks");
    expect(init?.method).toBe("POST");
    expect(new Headers(init?.headers).get("Content-Type")).toBe("application/json");
    expect(init?.body).toBe(JSON.stringify({ date: "2026-12-16" }));
    expect(lock.weekStart).toBe("2026-12-14");
  });

  it("lockWeek names what failed", async () => {
    vi.spyOn(api, "apiFetch").mockResolvedValue(new Response("{}", { status: 403 }));
    await expect(lockWeek("2026-12-16")).rejects.toMatchObject({
      status: 403,
      message: "The week could not be locked (HTTP 403).",
    });
  });
});

describe("review entries date helpers", () => {
  it("shortDay writes day and month name", () => {
    expect(shortDay("2026-01-05")).toBe("5 Jan");
    expect(shortDay("2026-12-31")).toBe("31 Dec");
    expect(shortDay("2026-02-10")).toBe("10 Feb");
  });

  it("names every weekday and month", () => {
    expect(dayWithWeekday("2026-12-13")).toBe("Sun 13 Dec");
    expect(dayWithWeekday("2026-12-14")).toBe("Mon 14 Dec");
    expect(dayWithWeekday("2026-12-15")).toBe("Tue 15 Dec");
    expect(dayWithWeekday("2026-12-16")).toBe("Wed 16 Dec");
    expect(dayWithWeekday("2026-12-17")).toBe("Thu 17 Dec");
    expect(dayWithWeekday("2026-12-18")).toBe("Fri 18 Dec");
    expect(dayWithWeekday("2026-12-19")).toBe("Sat 19 Dec");
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    months.forEach((name, i) => {
      expect(shortDay(`2026-${String(i + 1).padStart(2, "0")}-01`)).toBe(`1 ${name}`);
    });
  });

  it("addDays moves forward and back across month and year ends", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-12-18", 7)).toBe("2026-12-25");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
  });

  it("weekOf treats Sunday as the last day of its week", () => {
    expect(weekOf("2026-12-13")).toEqual({ monday: "2026-12-07", sunday: "2026-12-13" });
    expect(weekOf("2026-12-21")).toEqual({ monday: "2026-12-21", sunday: "2026-12-27" });
  });

  it("weekTitle in one month and rangeLabel in one year", () => {
    expect(weekTitle("2026-12-14")).toBe("14–20 Dec 2026");
    expect(weekRange("2026-12-30")).toBe("Mon 28 Dec – Sun 3 Jan 2027");
  });

  it("todayLocal is today's date in the browser calendar", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 5, 12, 0, 0));
    expect(todayLocal()).toBe("2026-01-05");
    vi.setSystemTime(new Date(2026, 10, 25, 12, 0, 0));
    expect(todayLocal()).toBe("2026-11-25");
    vi.useRealTimers();
  });

  it("stamp writes the day and the local time with leading zeros", () => {
    expect(stamp(new Date(2026, 11, 20, 14, 32).toISOString())).toBe("Sun 20 Dec 2026 at 14:32");
    expect(stamp(new Date(2026, 0, 5, 7, 4).toISOString())).toBe("Mon 5 Jan 2026 at 07:04");
  });

  it("CHART_DAYS is four weeks", () => {
    expect(CHART_DAYS).toBe(28);
  });
});
