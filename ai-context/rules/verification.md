---
paths: ["packages/verify/**", "**/*.spec.ts", "**/*.e2e.ts"]
---

# Verification — Playwright, axe-core & Visual Regression Gate

> `v1.1` · Updated: 2026-12-15
> **What it is:** `packages/verify` executes end-to-end user flows (passkey registration, seeded balances, step-up transfer), audits WCAG 2.2 AA with `axe-core`, and enforces visual regression baselines. Failures block merge in CI.
> **Checklist:** ✅ Deterministic seeded data (fixed IDs and amounts) · ✅ Role/label/`data-testid` selectors, never brittle utility classes · ✅ Visual baselines updated only after human/visual inspection · ✅ Zero `critical`/`serious` axe violations · ❌ `waitForTimeout` / arbitrary sleeps · ❌ Time- or order-dependent tests · ❌ Blindly overwriting visual baselines

## Principles

1. **Determinism over speed.** Fixed seeds and condition-based waits (`waitForURL`, `toBeVisible`) beat fast-and-flaky. Fix flaky waits; never bump retries to hide them.
2. **One test = one user journey.** Name tests by user intent (`user can register a passkey, view seeded balances, and execute a step-up transfer`).
3. **Every route audited for accessibility.** Any new or redesigned route is audited with `auditRouteWithAxe` (WCAG 2.2 AA, zero `critical`/`serious` violations).
4. **Evidence required.** CI uploads the Playwright HTML report and failure screenshots/traces as artifacts. Full procedure: `ai-context/skills/browser-verify/SKILL.md`.
