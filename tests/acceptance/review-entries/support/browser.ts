import { expect, type Page } from "@playwright/test";
import type { Idp, Who } from "./idp";

/** signs in through the stand-in provider as `who` and opens the review page from the landing page */
export async function openReview(page: Page, idp: Idp, who: Who): Promise<void> {
  idp.identity = who;
  await page.goto("/");
  const link = page.getByRole("main").getByRole("link", { name: /review.*entries/i }).first();
  await expect(link).toBeVisible();
  await link.click();
  const signIn = page.getByRole("button", { name: /sign in|log in/i }).first();
  if (await signIn.isVisible().catch(() => false)) await signIn.click();
  await expect(page.getByRole("grid")).toBeVisible({ timeout: 20_000 });
}
