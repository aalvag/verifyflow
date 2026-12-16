---
name: browser-verify
description: >-
  Runs and extends the VerifyFlow browser verification suite (Playwright E2E + axe-core
  WCAG 2.2 AA + visual regression) in packages/verify and CI. Activate when running pnpm verify,
  adding E2E flows, auditing routes with axe, updating visual baselines, or debugging CI failures.
metadata:
  scope: verifyflow
  audience: dev
  version: "1.0"
---

# browser-verify — Browser Verification Gate

The `verification` rule (`ai-context/rules/verification.md`) is the core policy. This skill is the **procedure** for running, extending, and debugging `packages/verify`.

## Before Starting

1. Read `ai-context/rules/verification.md`.
2. Ensure the workspace builds cleanly (`pnpm build`)—Playwright's `webServer` starts both `@verifyflow/api` (`:4000`) and `@verifyflow/web` (`:3000`).
3. Use fixed seeded data; if a new test needs extra seeded entities, add them to `apps/api/src/store.ts` rather than creating ad-hoc test data inline.

## Run

```bash
pnpm verify
pnpm --filter @verifyflow/verify exec playwright test --grep "passkey"
```

## Adding a New Flow

1. Name the test by user intent: `user can pay a beneficiary with passkey step-up`.
2. Select elements by accessible role/label or `data-testid`; never brittle CSS classes.
3. Wait on network, URL, or visible text conditions—never `waitForTimeout`.
4. Add `auditRouteWithAxe(page, "/new-route")` to `packages/verify/tests/a11y.spec.ts` (zero `critical`/`serious` violations).
5. Visual baselines: inspect the rendered screenshot before committing updated snapshots.

## Reading a Failure

1. **Flaky vs deterministic:** Re-run the isolated test twice. Fix non-deterministic waits; never increase retries to mask flakiness.
2. **Visual diff:** Compare expected vs actual PNGs side by side. Update snapshots only for intentional UI changes (remember CI runs on `ubuntu-latest` with `*-linux.png` baselines).
3. **Axe violation:** Fix the semantic HTML, label, or token contrast—never lower the severity threshold or disable rules.
