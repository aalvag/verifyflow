---
name: feature-flow
description: >-
  End-to-end engineering workflow for delivering features, UI changes, and fixes in VerifyFlow:
  load matching rules, plan scope, implement within monorepo boundaries, run full quality gates
  (harness check, lint, typecheck, build, test, Playwright + axe-core), run adversarial-review,
  and create an atomic English commit. Activate when implementing any non-trivial change or PR.
metadata:
  scope: verifyflow
  audience: dev
  version: "1.0"
---

# feature-flow — End-to-End Delivery Workflow

Follow these steps in order for every feature, refactor, or bug fix in VerifyFlow.

## 1. Load Context & Rules
1. Check `ai-context/rules/INDEX.md` and read every rule whose `paths:` matches the files you will touch (`monorepo`, `web-frontend`, `ui-editorial`, `api-graphql`, `security-auth`, `verification`).
2. Read the target files first—never guess symbol names, props, or `data-testid` contracts.

## 2. Scope & Plan
Define before editing:
- Exact files to modify and why.
- Which `data-testid` attributes, GraphQL contracts, or visual baselines are affected.
- Exact verification commands that must pass before committing.

## 3. Implement Within Boundaries
- Respect `monorepo` boundaries (`apps/web` never imports `apps/api`; shared UI lives in `packages/ui`).
- If touching UI (`packages/ui` or `apps/web`), follow `ui-editorial` and `accessibility`.
- If touching auth or mutations (`apps/api`), follow `api-graphql` and `security-auth`.

## 4. Run Full Verification Gates
```bash
pnpm check:ai-context
pnpm lint
pnpm typecheck
pnpm build
pnpm test
pnpm verify
```
If UI layout on `/` changed intentionally, inspect the rendered PNG before updating baselines (`pnpm --filter @verifyflow/verify exec playwright test --update-snapshots`), then re-run `pnpm verify` without flags.

## 5. Self-Audit Before Commit
Run the `adversarial-review` skill against `git diff` to catch boundary leaks, auth bypasses, accessibility regressions, or editorial design drift.

## 6. Atomic Commit
- Stage only files belonging to the task (`git status -sb`, `git diff --stat`).
- Commit in English using Conventional Commits: `<type>(<scope>): <description>`.
