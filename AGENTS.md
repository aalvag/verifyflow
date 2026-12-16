# AGENTS.md — verifyflow

## Source of Truth

- **Repository harness:** All agent conventions live here — path-scoped rules in `ai-context/rules/` and step-by-step skills in `ai-context/skills/` (symlinked in `.agents/skills/` for discovery).
- **Architecture & plan:** `docs/ARCHITECTURE.md` and `docs/ROADMAP.md`.

## Git

- **Main branch:** `main`
- **Commits:** Conventional Commits in English, `<type>(<scope>): <description>`, e.g. `feat(web): passkey login`.
- **Package manager:** `pnpm` (never `npm` or `yarn` inside the monorepo). Approved build scripts: `esbuild` (`allowBuilds` in `pnpm-workspace.yaml`).

## Stack

- **Monorepo:** pnpm workspaces + Turborepo. Node >= 20.
- **Web:** Next.js (App Router) + React + TypeScript. Server Components by default; Client Components only for real browser interactivity.
- **API:** GraphQL (Yoga) schema-first, Node.js. Thin resolvers: business logic lives in testable services.
- **UI:** Internal `@verifyflow/ui` package (`packages/ui`) following the editorial Mercury/Stripe system. No third-party UI libraries without a written decision in `docs/ARCHITECTURE.md`.
- **Auth:** WebAuthn/passkeys (FIDO2), `HttpOnly` session cookies, passkey step-up confirmation for transfers.
- **Verification:** Playwright + `axe-core` WCAG 2.2 AA + visual regression in `packages/verify`, enforced as a merge gate in GitHub Actions.

## Workspace Commands

```bash
pnpm install            # install full workspace
pnpm check:ai-context   # validate rules, skill symlinks, and harness hygiene
pnpm lint               # ESLint flat config in web; tsc --noEmit in other packages
pnpm typecheck          # tsc --noEmit across all 4 packages
pnpm build              # turbo: api (tsc) + web (next build)
pnpm test               # API integration and unit tests
pnpm verify             # Playwright E2E + axe-core WCAG 2.2 AA + visual regression
```

## Architecture

```
apps/web        Next.js dashboard (landing, passkey login, overview, new transfer)
apps/api        GraphQL API (auth, accounts, beneficiaries, transfers)
packages/ui     Shared editorial design system (tokens + components)
packages/verify Browser verification suite for CI (E2E + a11y + visual)
```

Boundary rules: `web` never imports from `api` (GraphQL over HTTP only), `api` never imports from `web`, and only `packages/*` is shared. An app never imports another app.

## Rules & Skills

- **Rules (`ai-context/rules/`):** Path-scoped conventions loaded when opening matching files. See `ai-context/rules/INDEX.md` for the full router table.
  - Note: Rule injection attaches to `Read` tool calls; reading files via shell (`cat`) does not inject rules. Always read the applicable rule before editing.
- **Skills (`ai-context/skills/`):** Step-by-step procedures discovered via `.agents/skills/`:

| Skill | When to use |
|---|---|
| `feature-flow` | End-to-end feature/fix delivery: rules -> plan -> implement -> verify -> review -> commit |
| `adversarial-review` | Independent pre-PR audit of `git diff` against repo rules with refutation pass |
| `accessibility` | Creating or modifying any UI component or route, or auditing WCAG 2.2 AA |
| `browser-verify` | Running or extending Playwright E2E, `axe-core`, or visual regression baselines |

## Hard Limits

- 100% seeded/demo data. Zero real credentials or secrets in the repository (`.env*` is gitignored).
- Zero work inside `node_modules/`, `.next/`, or `dist/` build artifacts.
