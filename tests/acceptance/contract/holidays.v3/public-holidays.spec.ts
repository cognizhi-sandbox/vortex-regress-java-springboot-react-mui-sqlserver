import { test, expect } from "@playwright/test";

// Contract test for holidays.v3: GET /api/v3/PublicHolidays/{year}/{countryCode}.
// Runs against the stub at VORTEX_STUB_URL_HOLIDAYS_V3, which checks each request against the contract.
const base = process.env.VORTEX_STUB_URL_HOLIDAYS_V3;

test.describe("holidays.v3 GET /api/v3/PublicHolidays/{year}/{countryCode}", () => {
  test.skip(!base, "VORTEX_STUB_URL_HOLIDAYS_V3 is not set");

  test("answers 200 with a JSON array of holidays", async ({ request }) => {
    const res = await request.get(`${base}/api/v3/PublicHolidays/2026/NZ`);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("json");
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    for (const h of body) {
      expect(typeof h.date).toBe("string");
      expect(h.date).toMatch(/^\d{4}-\d{2}-\d{2}/);
      expect(typeof h.name).toBe("string");
    }
  });
});
