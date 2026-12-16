# VerifyFlow Rules — Router

**How to use:** Find the rule(s) matching the area you are editing and read them before writing code.

- `on match`: Automatically injected by harnesses that support `paths:` globs when reading matching files.
- `on demand`: Must be read explicitly when working on cross-cutting concerns.

Priority if two rules overlap (most specific wins): file > package > repo.

| Rule | When it loads | Path | Scope |
|---|---|---|---|
| `monorepo` | **on match** | `ai-context/rules/monorepo.md` | pnpm/Turbo boundaries, zero cross-app imports, shared packages in `packages/*`. |
| `web-frontend` | **on match** | `ai-context/rules/web-frontend.md` | Next.js App Router, Server Components by default, native semantics, WCAG 2.2 AA, `data-testid`. |
| `ui-editorial` | **on match** | `ai-context/rules/ui-editorial.md` | Editorial light design system (`#FAFAFA`/`#FFFFFF`/`#E5E7EB`/`#0F172A`), zero shadows/gradients/decorative icons, `tabular-nums`. |
| `api-graphql` | **on match** | `ai-context/rules/api-graphql.md` | Schema-first GraphQL Yoga, thin resolvers, business logic in services, typed domain errors. |
| `verification` | **on match** | `ai-context/rules/verification.md` | Deterministic Playwright E2E, `axe-core` WCAG 2.2 AA, versioned visual baselines as CI gate. |
| `security-auth` | **on match** | `ai-context/rules/security-auth.md` | WebAuthn/FIDO2 passkeys, `HttpOnly` session cookies, transfer step-up verification, server-side authz. |
