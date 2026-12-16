---
name: adversarial-review
description: >-
  Independent pre-PR code review over git diff in VerifyFlow. Audits changes against the
  repository rules (security-auth, api-graphql, monorepo, web-frontend, ui-editorial,
  verification) and applies a mandatory refutation pass to eliminate false positives before
  reporting severity-ranked findings (P0-P3). Activate when reviewing a diff, PR, or branch.
metadata:
  scope: verifyflow
  audience: dev
  version: "1.0"
---

# adversarial-review — Diff Audit & Refutation Pass

Perform an independent, evidence-backed review of `git diff` (staged, unstaged, or `main...HEAD`).

## 1. Inspect the Diff
```bash
git status -sb
git diff --stat
git diff
```

## 2. Audit Across 4 Dimensions
Check every changed hunk against the matching rule in `ai-context/rules/`:
1. **Security & Auth (`security-auth`, `api-graphql`):**
   - Server-side authorization on every resolver/mutation?
   - Single-use expiring WebAuthn challenges and step-up verification on transfers?
   - No internal stack traces, secrets, or `localStorage` tokens?
2. **Architecture & Boundaries (`monorepo`):**
   - Zero cross-app imports (`web` <-> `api`)?
   - Shared UI in `packages/ui`, business logic in `apps/api/src/services/`?
3. **Editorial UI & Accessibility (`ui-editorial`, `web-frontend`, `accessibility`):**
   - Tokens from `packages/ui/src/tokens.ts`, zero drop shadows, zero gradients, zero decorative icons?
   - Native interactive elements, associated `<label>`, `aria-live` status regions, preserved `data-testid`s?
4. **Verification Determinism (`verification`):**
   - Fixed seeds, condition-based Playwright waits (no `waitForTimeout`), `axe-core` coverage on touched routes?

## 3. Mandatory Refutation Pass (Anti-False-Positive Filter)
Before reporting any finding:
- Re-read the full surrounding function and callers with `Read` (never judge from a 3-line diff hunk alone).
- Verify the issue is reachable, violates a concrete rule or contract, and is not already guarded upstream.
- Discard speculative "what-if" nitpicks or unrequested style preferences.

## 4. Output Format
Report only verified findings ordered by severity (`P0` blocker, `P1` high, `P2` medium, `P3` minor):
`Severity | File:Line | Rule | Issue | Concrete Fix`

If every check passes and no verified issues remain, output:
`Adversarial review: no blocking findings.`
