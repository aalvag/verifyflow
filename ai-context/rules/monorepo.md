---
paths: ["apps/**", "packages/**", "package.json", "pnpm-workspace.yaml", "turbo.json"]
---

# Monorepo — fronteras pnpm/Turbo

> `v1.0` · Actualizado: 2026-12-10
> **Qué es:** El workspace tiene dos apps (`web`, `api`) y paquetes compartidos (`ui`,
> `verify`). Las fronteras son la arquitectura: una app nunca importa otra app, y lo
> compartido vive en `packages/*` con dueño y versión.
> **Revisar:** ✅ Imports solo vía dependencia declarada del paquete (`workspace:*`) · ✅ Scripts `build`/`lint`/`test`/`typecheck` por paquete para Turbo · ✅ Secretos solo en `.env*` local (gitignored) · ❌ Importar `../../otra-app/...` · ❌ Dependencia compartida copiada en dos apps en vez de paquete · ❌ `npm`/`yarn` adentro del monorepo

## Principios

1. **Fronteras por paquete.** `web` consume `api` por HTTP/GraphQL, nunca por import.
   `ui` no conoce GraphQL ni rutas; `verify` no conoce componentes: conoce URLs y flujos.
2. **Lo compartido se versiona cuando se publica.** Sin paquetes publicados no hay
   Changesets: ceremonia vacía en un demo. Si `packages/ui` se publica algún día,
   entra Changeset en ese momento; mientras tanto, el contrato es el git history.
3. **Turbo manda en el orden.** Si un paquete necesita el build de otro, se declara en
   el `dependsOn` del task, no con un script manual `cd ../x && build`.
4. **Raíz mínima.** En la raíz solo viven workspace, turbo y tsconfig base. Config de
   una app vive en su carpeta; config de un paquete vive en su carpeta.
