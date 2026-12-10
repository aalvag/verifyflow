# AGENTS.md — verifyflow

## Fuente de verdad

- **Este repo** → todo el contexto vive acá: rules en `ai-context/rules/`, skills en
  `ai-context/skills/` (enlazados en `.agents/skills/` para discovery). No hay
  cross-team: es un proyecto personal público.
- **Diseño y plan** → `docs/ARCHITECTURE.md` y `docs/ROADMAP.md`.

## Git

- **Rama principal:** `main`
- **Commits:** `<type>(<scope>): <desc>` en inglés, p. ej. `feat(web): passkey login`
- **Package manager:** pnpm (nunca npm/yarn adentro del monorepo). Builds scripts
  aprobados: `esbuild` (`allowBuilds` en `pnpm-workspace.yaml`).

## Stack

- **Monorepo:** pnpm workspaces + Turborepo. Node ≥ 20.
- **Web:** Next.js (App Router) + React + TypeScript. Server Components por defecto;
  Client Components solo para interactividad real.
- **API:** GraphQL (Yoga) schema-first, Node.js. Resolvers finos: la lógica vive en
  servicios, no en el resolver.
- **UI:** paquete propio `packages/ui` (tokens + componentes + Storybook). Nada de
  librerías de UI de terceros sin una decisión escrita en `docs/ARCHITECTURE.md`.
- **Auth:** WebAuthn/passkeys (FIDO2), sesión HttpOnly, step-up para transferencias.
- **Verificación:** Playwright + axe-core + regresión visual en `packages/verify`,
  gate de merge en GitHub Actions (GitLab espejo cortado en la revisión adversarial).

## Comandos no-obvios

```bash
pnpm install          # workspace completo; esbuild ya está aprobado
pnpm build            # turbo: api (tsc) + web (next build)
pnpm typecheck        # tsc --noEmit en los 4 paquetes
pnpm lint             # ESLint flat en web; tsc en el resto (transitorio, ver ROADMAP)
pnpm verify           # suite de verificación (Fase 4; hoy stub que falla a propósito)
```

> `pnpm verify` **falla a propósito** hasta la Fase 4: es el gate futuro, no un bug.
> El job `verify` en GitLab CI está `allow_failure: true` por la misma razón.

## Arquitectura

```
apps/web        Next.js dashboard (login, saldos, beneficiarios, transferencias)
apps/api        GraphQL API (auth, cuentas, beneficiarios, transferencias)
packages/ui     design system compartido (tokens, componentes, Storybook)
packages/verify motor de verificación de browser para CI (E2E + a11y + visual)
```

Reglas de frontera: `web` nunca importa de `api` (solo vía GraphQL HTTP), `api` nunca
importa de `web`, y solo `packages/*` es compartido. Una app no importa otra app.

Los patrones no son skills: son **rules** de `ai-context/rules/`, que el harness
inyecta solo al abrir un archivo que matchea su `paths:`. El router con la tabla
completa vive en `ai-context/rules/INDEX.md` — ese archivo sí está siempre en contexto.

🔴 **La inyección va adjunta a la tool `Read`** (medido en front-b2b, 2026-08-28):
abrir un archivo con `cat` por Bash **no inyecta ninguna rule**. Si trabajás por
shell, estás sin convenciones: leé la rule que aplica con `Read` antes de escribir.

## Skills

Procedimientos paso a paso en `ai-context/skills/` (auto-invocan por description
matching desde `.agents/skills/`):

| Skill | Cuándo |
|---|---|
| `browser-verify` | Correr o extender la suite de verificación, PRs con cambios de UI |
| `accessibility` | Crear/modificar cualquier componente o página, auditorías WCAG |

## Límites duros

- Datos 100% semilla/demo. Nada de credenciales reales ni secretos en el repo (`.env*` gitignored).
- Cero código, datos o assets de proyectos de empleadores: patrones reescritos, nunca copiados.
- Sin trabajo en `node_modules/`, `.next/` ni `dist/` (artefactos).
