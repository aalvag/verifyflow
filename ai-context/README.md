# ai-context — VerifyFlow Agent Harness

Structured engineering context for AI agents and human contributors: path-scoped rules, executable workflow skills, and automated CI validation.

## Layout

| Path | Purpose |
|---|---|
| `rules/` | Area-specific conventions with `paths:` frontmatter. `INDEX.md` is the router. |
| `skills/` | Step-by-step procedures (`feature-flow`, `adversarial-review`, `accessibility`, `browser-verify`), symlinked in `.agents/skills/`. |

## How to Use

1. Start at `../AGENTS.md` (repository source of truth).
2. Before editing code, read the rule whose `paths:` matches the files you will touch (see `rules/INDEX.md`).
3. For multi-step workflows (delivering a feature, reviewing a diff, auditing accessibility, running browser verification), follow the matching skill in `skills/`.
4. `docs/ARCHITECTURE.md` and `docs/ROADMAP.md` define *what* is built; `ai-context/` defines *how* it is built and verified.

## Maintenance & CI Enforcement

- Every rule in `rules/` must have valid `paths:` frontmatter and be registered in `rules/INDEX.md`.
- Every skill in `skills/` must have `SKILL.md` with `name:` and `description:` frontmatter and a matching symlink in `.agents/skills/`.
- `pnpm check:ai-context` runs in GitHub Actions CI on every push and PR so the harness stays aligned with the codebase.
