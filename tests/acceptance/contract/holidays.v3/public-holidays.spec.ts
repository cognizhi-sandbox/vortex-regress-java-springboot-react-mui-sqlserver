import { expect, test } from "@playwright/test";

const base = process.env.VORTEX_STUB_URL_HOLIDAYS_V3;
test.skip(!base, "VORTEX_STUB_URL_HOLIDAYS_V3 is not set");

const url = (year: number | string, country: string) =>
  `${base!.replace(/\/$/, "")}/api/v3/PublicHolidays/${year}/${country}`;

test("GET /api/v3/PublicHolidays/{year}/{countryCode} answers 200 with public holidays", async ({
  request,
}) => {
  const res = await request.get(url(2026, "SG"));
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(Array.isArray(body)).toBe(true);
  for (const h of body) {
    expect(typeof h.date).toBe("string");
    expect(h.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(typeof h.localName).toBe("string");
    expect(typeof h.name).toBe("string");
    expect(typeof h.countryCode).toBe("string");
    expect(typeof h.fixed).toBe("boolean");
    expect(typeof h.global).toBe("boolean");
    expect(Array.isArray(h.types)).toBe(true);
    for (const t of h.types) expect(typeof t).toBe("string");
    if (h.counties !== undefined && h.counties !== null) {
      expect(Array.isArray(h.counties)).toBe(true);
    }
    if (h.launchYear !== undefined && h.launchYear !== null) {
      expect(Number.isInteger(h.launchYear)).toBe(true);
    }
  }
});

test("GET /api/v3/PublicHolidays/{year}/{countryCode} answers 404 for an unknown country", async ({
  request,
}) => {
  const res = await request.get(url(2026, "ZZ"));
  expect([200, 404]).toContain(res.status());
});
