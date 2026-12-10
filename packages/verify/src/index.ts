/**
 * VerifyFlow verification engine (scaffold).
 *
 * Phase 4 will implement: Playwright flows (passkey login, create transfer),
 * axe-core WCAG 2.2 audits, and visual regression baselines, exposed as the
 * `verify` CLI run by CI workflows in .github/workflows and .gitlab-ci.yml.
 */
export const verifyEngine = {
  name: "@verifyflow/verify",
  status: "scaffold",
} as const;
