import { expect, test } from "@playwright/test";

const base = process.env.VORTEX_STUB_URL_NOTIFICATION_V1;
test.skip(!base, "VORTEX_STUB_URL_NOTIFICATION_V1 is not set");

const url = () => `${base!.replace(/\/$/, "")}/v1/notifications`;

test("POST /v1/notifications accepts a full notification with 202 and an id", async ({
  request,
}) => {
  const res = await request.post(url(), {
    data: { event: "time_entry_saved", subject: "user-1", entryId: "42" },
  });
  expect(res.status()).toBe(202);
  const body = await res.json();
  expect(typeof body.id).toBe("string");
});

test("POST /v1/notifications accepts a notification with only the required fields", async ({
  request,
}) => {
  const res = await request.post(url(), {
    data: { event: "time_entry_saved", subject: "user-2" },
  });
  expect(res.status()).toBe(202);
  expect(typeof (await res.json()).id).toBe("string");
});
