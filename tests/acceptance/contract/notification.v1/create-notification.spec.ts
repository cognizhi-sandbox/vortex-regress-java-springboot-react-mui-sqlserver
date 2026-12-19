import { test, expect } from "@playwright/test";

// Contract test for notification.v1: POST /v1/notifications.
// Runs against the stub at VORTEX_STUB_URL_NOTIFICATION_V1, which checks each request against the contract.
const base = process.env.VORTEX_STUB_URL_NOTIFICATION_V1;

test.describe("notification.v1 POST /v1/notifications", () => {
  test.skip(!base, "VORTEX_STUB_URL_NOTIFICATION_V1 is not set");

  test("accepts a notification and answers with a success status", async ({ request }) => {
    const res = await request.post(`${base}/v1/notifications`, {
      data: {
        recipient: "reader@example.com",
        subject: "Contract test",
        message: "A notification sent by the contract test.",
      },
    });
    expect(res.status()).toBeGreaterThanOrEqual(200);
    expect(res.status()).toBeLessThan(300);
  });
});
