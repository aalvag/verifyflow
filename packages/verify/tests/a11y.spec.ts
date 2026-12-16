import { expect, test } from "@playwright/test";
import { auditRouteWithAxe } from "./helpers/a11y";
import { attachVirtualAuthenticator } from "./helpers/webauthn";

test("landing and login routes have zero critical or serious axe violations", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "VerifyFlow" })).toBeVisible();
  await auditRouteWithAxe(page, "/");

  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Passkey Access" })).toBeVisible();
  await auditRouteWithAxe(page, "/login");
});

test("authenticated dashboard route has zero critical or serious axe violations", async ({
  page,
}) => {
  const detach = await attachVirtualAuthenticator(page);

  try {
    await page.goto("/login");
    await page.getByTestId("register-passkey-btn").click();
    await page.waitForURL("**/dashboard");
    await expect(page.getByTestId("dashboard-user-email")).toBeVisible();

    await auditRouteWithAxe(page, "/dashboard");

    await page.getByTestId("new-transfer-link").click();
    await page.waitForURL("**/transfers/new");
    await expect(page.getByRole("heading", { name: "New Transfer" })).toBeVisible();
    await auditRouteWithAxe(page, "/transfers/new");
  } finally {
    await detach();
  }
});
