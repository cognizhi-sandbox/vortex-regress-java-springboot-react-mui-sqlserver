import type { Server } from "node:http";
import { expect, test } from "@playwright/test";
import { ISSUER, startProvider, stop } from "../support";

let provider: Server;

test.beforeAll(async () => {
  test.setTimeout(300_000);
  provider = await startProvider();
});

test.afterAll(async () => {
  await stop(provider);
});

// case: CGNZ92-C-0038@v1
test("[CGNZ92-C-0038] an anonymous visit to the root and the record page is sent to sign in", async ({
  page,
}) => {
  for (const path of ["/", "/record"]) {
    await page.context().clearCookies();
    await page.goto(path);
    await page.waitForURL((url) => url.href.startsWith(`${ISSUER}/authorize`), { timeout: 30_000 });
    expect(page.url()).toContain("client_id=");
    // No application content was shown before the redirect.
    await expect(page.getByRole("button", { name: /save/i })).toHaveCount(0);
  }
});
