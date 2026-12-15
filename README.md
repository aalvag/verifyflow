# VerifyFlow

A public demo of a payments dashboard — and the platform machinery around it:
a pnpm/Turborepo monorepo with a Next.js web app, a GraphQL API, a shared
design-system package, passkey (WebAuthn) authentication with step-up
confirmation, and (in Phase 4) automated browser verification — Playwright
end-to-end checks, automated accessibility audits, and visual regression —
gating merges in GitHub Actions.

Built to demonstrate frontend platform engineering end to end: shared packages,
typed GraphQL boundaries, passkey authentication, and automated verification
gates. All data is seeded demo data — no real money, no proprietary code.

## Current Status (Phases 0–3 implemented)

- **Phase 0–1 (Monorepo & CI):** `pnpm install --frozen-lockfile`, `pnpm lint`,
  `pnpm typecheck`, `pnpm build`, and `pnpm test` run green locally;
  [`.github/workflows/ci.yml`](.github/workflows/ci.yml) is configured for PRs
  and `main`.
- **Phase 2 (GraphQL API & Passkey Auth):** `apps/api` serves a schema-first
  GraphQL Yoga API with a seeded in-memory store (`demo@verifyflow.dev`, 2 USD
  accounts, 3 beneficiaries, 2 historical transfers), `@simplewebauthn/server`
  registration/login, HMAC-signed `HttpOnly` session cookies, and mandatory
  WebAuthn step-up (`userVerification: required`) + idempotency on
  `createTransfer` (7 unit/integration tests passing).
- **Phase 3 (Design System & Web Dashboard):** `packages/ui` provides design
  tokens and 4 accessible components (`Button`, `Card`, `Badge`, `Input`);
  `apps/web` implements `/`, `/login`, `/dashboard`, and `/transfers/new`
  connected via same-origin `/graphql` Next.js rewrite and Apollo Client.
- **Phase 4 (Pending — Next Active Stage):** `packages/verify` (`pnpm verify`)
  still fails on purpose as a stub until Playwright E2E, `axe-core` audits, and
  Linux CI visual baselines are implemented.

See [`docs/ROADMAP.md`](docs/ROADMAP.md) and
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for details.

## Stack

| Layer | Tech |
|---|---|
| Monorepo | pnpm workspaces + Turborepo |
| Web | Next.js 16 (App Router), React 19, TypeScript, Apollo Client |
| API | GraphQL Yoga, Node.js, `@simplewebauthn/server` |
| UI package | `@verifyflow/ui` (design tokens, `Button`, `Card`, `Badge`, `Input`) |
| Auth | WebAuthn / Passkeys (FIDO2), `HttpOnly` session cookie, step-up confirmation |
| Verification | `packages/verify` — Playwright, `axe-core`, visual regression (Phase 4) |

## Layout

```
apps/
  web/        Next.js dashboard (/, /login, /dashboard, /transfers/new)
  api/        GraphQL API (auth, accounts, beneficiaries, transfers)
packages/
  ui/         Shared design system (tokens, Button, Card, Badge, Input)
  verify/     Browser verification engine (Phase 4 — currently stub)
docs/
  ARCHITECTURE.md   Decisions and platform design notes
  ROADMAP.md        Phased build plan
```

## Quick start

```bash
pnpm install
pnpm dev        # starts web (http://localhost:3000) + api (http://localhost:4000/graphql)
pnpm lint       # ESLint in web + tsc --noEmit in api and ui
pnpm typecheck  # tsc --noEmit across all 4 packages
pnpm build      # tsc build in api + next build in web
pnpm test       # unit & integration tests in api
pnpm verify     # Phase 4 browser-verification suite (currently fails as stub)
```

## Author

David Alvarez — Senior Frontend & Mobile Engineer (Vue.js, TypeScript, React,
React Native, WebAuthn). Buenos Aires, Argentina (remote).
