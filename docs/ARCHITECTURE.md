# Architecture

## Context

VerifyFlow is a public demo of a payments dashboard plus the platform
machinery around it (monorepo, shared packages, CI verification gates). The
goal is to demonstrate senior frontend platform engineering with evidence a
reviewer can run: demo URL, CI history, Storybook, and verification reports.

## Decisions

- **pnpm workspaces + Turborepo.** Shared UI package consumed by the web app;
  Turbo pipelines (build/test/typecheck) with caching. Changesets for package
  versioning from Phase 3.
- **Next.js (App Router) for web.** SSR/RSC where data is server-shaped
  (balances, history), client components for interactive transfer flows.
- **GraphQL (Yoga) for API.** Schema-first; persisted seeded demo data in
  Phase 2, dataloaders if N+1 appears in transfer/beneficiary resolvers.
- **WebAuthn passkeys for auth.** Passwordless login with step-up confirmation
  for transfers; session cookie hardening (HttpOnly, SameSite) and CSP headers
  at the Next.js layer.
- **Verification as a package.** `packages/verify` owns Playwright E2E, axe
  WCAG 2.2 audits, and visual baselines; the same commands run locally, in
  GitHub Actions, and in GitLab CI (`pnpm verify`).
- **Experimentation + RUM (Phase 5).** GrowthBook flags for UI experiments and
  Web Vitals collection surfaced in an in-app performance page.

## Boundaries

- No real money movement, no real credentials: WebAuthn ceremonies run against
  per-visitor authenticators with seeded demo accounts.
- No code, data, or assets from any employer project: patterns only, written
  fresh for this repository.

## Success metrics (targets, to be measured and published in README)

- Lighthouse performance/accessibility >= 95 on key routes.
- CI pipeline (build + typecheck + tests + verify) under 10 minutes.
- Zero critical/serious axe violations on dashboard routes.
