# @verifyflow/verify

Automated browser verification for VerifyFlow: end-to-end flows (Playwright),
WCAG 2.2 accessibility audits (axe-core), and visual regression screenshots —
run in GitHub Actions and GitLab CI as a merge gate.

Status: planned (Phase 4 in `docs/ROADMAP.md`). The package is scaffolded with
its dependencies declared; the runner lands with the dashboard flows it checks
(passkey login, create transfer, history).

Design goals, borrowed from production practice:

- Deterministic, seeded demo data so runs are reproducible locally and in CI.
- A11y failures and visual diffs block merges; reports are attached to the PR.
- Shared probes so the same checks run against PR preview deployments.
