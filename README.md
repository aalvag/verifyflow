# VerifyFlow

A public, production-grade demo of a fintech payments dashboard — and the platform
machinery that keeps it shippable: a pnpm/Turborepo monorepo with a Next.js web app,
a GraphQL API, a shared design-system package, passkey (WebAuthn) authentication,
and an automated browser-verification engine (Playwright + axe-core: end-to-end,
WCAG 2.2 accessibility, and visual regression) gating every merge in CI.

Built to demonstrate frontend platform engineering end to end: shared packages,
preview environments, verification gates, experimentation, and web performance
measurement. All data is seeded demo data — no real money, no proprietary code.

## Stack

| Layer | Tech |
|---|---|
| Monorepo | pnpm workspaces + Turborepo + Changesets |
| Web | Next.js (App Router), React, TypeScript |
| API | GraphQL (Yoga), Node.js |
| UI package | React components, Design Tokens, Storybook |
| Auth | WebAuthn / Passkeys (FIDO2), step-up confirmation |
| Verification | Playwright, axe-core, visual regression — GitHub Actions + GitLab CI |
| Experimentation | GrowthBook feature flags, Web Vitals RUM |

## Layout

```
apps/
  web/        Next.js dashboard (login, balances, transfers, history)
  api/        GraphQL API (auth, accounts, beneficiaries, transfers)
packages/
  ui/         Shared design system (components, tokens, Storybook)
  verify/     Browser verification engine (E2E + a11y + visual) for CI
docs/
  ARCHITECTURE.md   Decisions and platform design notes
  ROADMAP.md        Phased build plan
```

## Status

Scaffolded 2026-12-10. See `docs/ROADMAP.md` for the phased plan. The first
milestone is a runnable monorepo (install, build, typecheck, CI green) before
feature work begins.

## Quick start (planned)

```bash
pnpm install
pnpm dev        # web + api through Turborepo
pnpm verify     # browser-verification suite (Playwright + axe)
```

## Author

David Alvarez — Senior Frontend & Mobile Engineer (Vue.js, TypeScript, React,
React Native, WebAuthn). Buenos Aires, Argentina (remote).
