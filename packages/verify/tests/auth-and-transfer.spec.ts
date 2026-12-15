import { expect, test } from "@playwright/test";
import { attachVirtualAuthenticator } from "./helpers/webauthn";

test("user can register a passkey, view seeded balances, and execute a step-up transfer", async ({
  page,
}) => {
  const detach = await attachVirtualAuthenticator(page);

  try {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Passkey Access" })).toBeVisible();

    await page.getByTestId("register-passkey-btn").click();
    await page.waitForURL("**/dashboard");

    await expect(page.getByTestId("dashboard-user-email")).toContainText("demo@verifyflow.dev");
    await expect(page.getByTestId("account-balance-acc-checking")).toHaveText("$12,500.00");
    await expect(page.getByTestId("account-balance-acc-savings")).toHaveText("$48,000.00");

    await page.getByTestId("new-transfer-link").click();
    await page.waitForURL("**/transfers/new");

    await page.getByTestId("transfer-amount-input").fill("150.00");
    await page.getByTestId("transfer-reference-input").fill("Playwright E2E payment");
    await page.getByTestId("submit-transfer-btn").click();

    await expect(page.getByTestId("transfer-status")).toContainText("completed");
    await expect(page.getByTestId("transfer-status")).toContainText("$150.00");

    await page.getByRole("link", { name: "Back to dashboard" }).click();
    await page.waitForURL("**/dashboard");

    await expect(page.getByTestId("account-balance-acc-checking")).toHaveText("$12,350.00");
    await expect(page.getByTestId("transfers-list")).toContainText("Playwright E2E payment");
  } finally {
    await detach();
  }
});
