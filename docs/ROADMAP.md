# Roadmap

Phased build, part-time. Each phase ends green in CI before the next starts.

- [x] **Phase 0 — Scaffold** (2026-12-10): repo, pnpm/Turbo monorepo layout,
      apps/web + apps/api + packages/ui + packages/verify skeletons, docs.
- [ ] **Phase 1 — Runnable monorepo**: `pnpm install`, build/typecheck/lint
      green locally and in GitHub Actions + GitLab CI; web landing + API health.
- [ ] **Phase 2 — API + auth**: GraphQL schema (accounts, beneficiaries,
      transfers) with seeded data; WebAuthn registration/login, session,
      step-up confirmation; CSP/security headers.
- [ ] **Phase 3 — Web dashboard + UI package**: Next.js dashboard (balances,
      beneficiaries, create transfer, history), Storybook for `packages/ui`,
      Changesets wired for shared package versioning.
- [ ] **Phase 4 — Verification engine**: Playwright flows (passkey login, create
      transfer), axe WCAG 2.2 audits, visual regression baselines; `pnpm verify`
      as a merge gate in both CIs, reports attached to PRs.
- [ ] **Phase 5 — Experimentation + performance**: GrowthBook flags + one live
      experiment, Web Vitals RUM page, Lighthouse budgets in CI.
- [ ] **Phase 6 — Publish**: deploy demo, record walkthrough, fill README with
      measured metrics (pipeline time, check counts, Lighthouse scores).
