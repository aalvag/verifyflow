---
paths: ["apps/**", "packages/**", "package.json", "pnpm-workspace.yaml", "turbo.json"]
---

# Monorepo — pnpm & Turborepo Boundaries

> `v1.1` · Updated: 2026-12-15
> **What it is:** The workspace contains two apps (`web`, `api`) and two shared packages (`ui`, `verify`). Boundaries are the architecture: an app never imports another app, and shared code lives in `packages/*` with explicit workspace dependencies.
> **Checklist:** ✅ Imports only via declared `workspace:*` dependencies · ✅ `build`/`lint`/`test`/`typecheck` scripts per package for Turbo · ✅ Secrets only in gitignored `.env*` · ❌ Cross-app relative imports (`../../other-app/...`) · ❌ Duplicating shared utilities across apps · ❌ `npm` or `yarn` inside the monorepo

## Principles

1. **Strict package boundaries.** `web` consumes `api` over HTTP/GraphQL, never by file import. `ui` knows nothing about GraphQL or Next.js routes; `verify` knows nothing about React internals—only URLs, roles, and `data-testid` contracts.
2. **No premature publishing ceremony.** Packages are private workspace packages (`workspace:*`). Git history is the contract until a package is published externally.
3. **Turbo owns task orchestration.** Declare cross-package build dependencies in `turbo.json` (`dependsOn`), never with ad-hoc `cd ../x && build` scripts.
4. **Minimal root.** Only workspace, Turbo, and shared base config live at the root. App- and package-specific config stays inside its own directory.
