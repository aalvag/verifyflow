import { expect, test } from "@playwright/test";

test("landing page matches Linux visual baseline", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "VerifyFlow" })).toBeVisible();
  await expect(page).toHaveScreenshot("landing-page.png", { fullPage: true });
});
