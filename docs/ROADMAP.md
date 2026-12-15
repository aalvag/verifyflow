# Roadmap

Reduced after adversarial review (2026-12-10): single CI (GitHub), no Phase 5
(GrowthBook/RUM cut), no Changesets, no GitLab verify job, no full Storybook
until the core is green. **Timebox: ~25 h.** Kill criterion: if passkey login
does not run green in CI within the timebox, stop and keep only the scaffold.

- [x] **Phase 0 — Scaffold** (2026-12-10): repo, pnpm/Turbo monorepo layout,
      apps/web + apps/api + packages/ui + packages/verify skeletons, docs.
- [x] **Phase 1 — Runnable monorepo** (2026-12-15): `pnpm install`, `pnpm lint`,
      `pnpm typecheck`, `pnpm build`, and `pnpm test` green locally; hardened
      `.github/workflows/ci.yml` ready for remote CI on push.
- [x] **Phase 2 — API + auth (MVP)** (2026-12-15): GraphQL schema (`accounts`,
      `beneficiaries`, `transfers`, seeded in-memory store) with `@simplewebauthn/server`;
      single seeded demo user (`demo@verifyflow.dev`) + own passkey registration;
      HMAC-signed HttpOnly session cookie; step-up (`userVerification: required`)
      enforced on `createTransfer` with idempotency key; 7 unit/integration tests
      passing.
- [x] **Phase 3 — Web dashboard + UI package (MVP)** (2026-12-15): `packages/ui`
      exports tokens + `Button`, `Card`, `Badge`, `Input`; `apps/web` implements
      `/`, `/login`, `/dashboard`, and `/transfers/new` with same-origin `/graphql`
      rewrite and Apollo Client (`ACCOUNT_FIELDS_FRAGMENT`).
- [x] **Phase 4 — Verification (GitHub CI only)** (2026-12-15):
      `playwright.config.ts` in `packages/verify`; passkey registration +
      step-up transfer E2E via CDP virtual WebAuthn authenticator; `axe-core`
      WCAG 2.2 AA audits on `/`, `/login`, and `/dashboard`; Linux Chromium
      visual baseline on `/`. `pnpm verify` gated in `.github/workflows/ci.yml`.
- [ ] **Phase 5 — Publish**: deploy demo (single URL), record walkthrough,
      README with measured metrics from real runs (CI duration, check counts,
      axe findings). Nothing claimed in present tense that was not run.

Explicitly cut: GrowthBook/RUM, Changesets, GitLab CI verify job, full
Storybook site, multi-user seeded accounts, canvas/charts beyond the 3 routes.
