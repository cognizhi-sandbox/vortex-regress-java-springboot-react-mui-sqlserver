import { describe, expect, it } from "vitest";

import {
  addDays,
  dayWithWeekday,
  fullDay,
  hoursText,
  rangeLabel,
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
