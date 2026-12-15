# @verifyflow/verify

Automated browser verification for VerifyFlow: end-to-end flows (Playwright),
WCAG 2.2 AA accessibility audits (`axe-core`), and visual regression screenshots —
running in GitHub Actions as a required merge gate (`pnpm verify`).

## What is verified

- **E2E (`tests/auth-and-transfer.spec.ts`):** Uses a real CDP WebAuthn virtual
  authenticator (`ctap2`, `userVerification: true`) to register a passkey on
  `/login`, inspect seeded USD balances on `/dashboard`, execute a step-up
  verified transfer on `/transfers/new`, and confirm the updated balance.
- **Accessibility (`tests/a11y.spec.ts`):** Runs `axe-core` (`wcag2a`, `wcag2aa`,
  `wcag21aa`, `wcag22aa`) on `/`, `/login`, and authenticated `/dashboard`,
  failing on any `critical` or `serious` violations.
- **Visual regression (`tests/visual.spec.ts`):** Compares `/` against the
  Linux Chromium baseline (`tests/__screenshots__/visual.spec.ts/landing-page-linux.png`).
