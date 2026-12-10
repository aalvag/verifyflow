# Architecture

## Context

VerifyFlow is a public demo of a payments dashboard plus the platform
machinery around it (monorepo, shared packages, CI verification gates). The
goal is to demonstrate senior frontend platform engineering with evidence a
reviewer can run: demo URL, CI history, Storybook, and verification reports.

## Decisions

- **pnpm workspaces + Turborepo.** Shared UI package consumed by the web app;
  Turbo pipelines (build/test/typecheck) with caching. No Changesets until a
  package is actually published.
- **Next.js (App Router) for web.** SSR/RSC where data is server-shaped
  (balances, history), client components for interactive transfer flows.
  Data layer: Apollo Client (cache + colocated fragments); mutations
  invalidate the affected queries explicitly (no stale balances).
- **GraphQL (Yoga) for API.** Schema-first; seeded in-memory store for the MVP.
  Deployed same-origin via a Next.js rewrite to the API: one public URL, so
  the WebAuthn RP ID and session cookie stay trivial.
- **WebAuthn passkeys for auth.** `@simplewebauthn/server` + browser client —
  never hand-rolled attestation/assertion. One seeded demo user with
  self-registration of their own passkey; HttpOnly session; step-up
  (`userVerification: required`) only on create-transfer. Security headers
  (CSP et al.) at the Next.js layer.
- **Verification as a package.** `packages/verify` owns a Playwright config,
  seeded-credential flows (`browserContext.credentials`), axe audits, and
  visual baselines generated inside the Linux CI container. GitHub Actions
  only for MVP; GitLab mirror cut (see ROADMAP).

## Boundaries

- No real money movement, no real credentials: WebAuthn ceremonies run against
  per-visitor authenticators with a single seeded demo account whose passkey
  each visitor registers themselves (state in server memory for the MVP).
- No code, data, or assets from any employer project: patterns only, written
  fresh for this repository.

## Success metrics (targets, to be measured and published in README)

- Lighthouse performance/accessibility >= 95 on key routes.
- GitHub CI pipeline (build + typecheck + tests + verify) under 10 minutes.
- Zero critical/serious automated axe findings on dashboard routes (automated
  audits only — not a WCAG conformity claim).
