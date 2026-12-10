# Roadmap

Reduced after adversarial review (2026-12-10): single CI (GitHub), no Phase 5
(GrowthBook/RUM cut), no Changesets, no GitLab verify job, no full Storybook
until the core is green. **Timebox: ~25 h.** Kill criterion: if passkey login
does not run green in CI within the timebox, stop and keep only the scaffold.

- [x] **Phase 0 — Scaffold** (2026-12-10): repo, pnpm/Turbo monorepo layout,
      apps/web + apps/api + packages/ui + packages/verify skeletons, docs.
- [ ] **Phase 1 — Runnable monorepo**: `pnpm install`, build/typecheck/lint
      green locally and in GitHub Actions; web landing + API health.
      (Locally green at scaffold time; remote CI not yet run — no remote yet.)
- [ ] **Phase 2 — API + auth (MVP)**: GraphQL schema (accounts, beneficiaries,
      transfers, seeded in-memory store) with `@simplewebauthn/server`;
      single seeded demo user + own passkey registration; HttpOnly session;
      step-up confirmation only on create-transfer; deploy same-origin via
      Next.js rewrite to the API (one URL: trivial RP ID and cookies).
- [ ] **Phase 3 — Web dashboard + UI package (MVP)**: 3 routes (login,
      dashboard/balances, create transfer) consuming `packages/ui` (3–4
      components + tokens); Apollo Client with cache + one colocated fragment.
- [ ] **Phase 4 — Verification (GitHub CI only)**: `playwright.config.ts` in
      `packages/verify`; login via seeded `browserContext.credentials`, one
      transfer flow, axe audits on 2 routes, one visual baseline generated
      inside the Linux CI container. `pnpm verify` becomes a required check.
- [ ] **Phase 5 — Publish**: deploy demo (single URL), record walkthrough,
      README with measured metrics from real runs (CI duration, check counts,
      axe findings). Nothing claimed in present tense that was not run.

Explicitly cut: GrowthBook/RUM, Changesets, GitLab CI verify job, full
Storybook site, multi-user seeded accounts, canvas/charts beyond the 3 routes.
