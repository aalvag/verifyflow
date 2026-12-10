# Rules de verifyflow — router

**Cómo usarlo:** buscar en la tabla la rule que aplica a la tarea y leer ese archivo antes
de escribir código. No hace falta leerlas todas.

Columna *When it loads*: `on match` entra sola cuando se lee un archivo que matchea su
`paths:` — no hay que abrirla. `on demand` **hay que leerla explícitamente**: no hay glob
que la dispare, así que nadie la carga por vos.

Este INDEX sí está siempre en contexto: es el único archivo sin `paths:` que vive en
`ai-context/rules/`, y está para que las `on demand` sean descubribles.

Prioridad si dos rules se solapan (gana la más específica): archivo > carpeta > repo.

| Rule | When it loads | Leer | Qué cubre |
|---|---|---|---|
| `monorepo` — fronteras pnpm/Turbo, sin imports cruzados entre apps | **on match** | `ai-context/rules/monorepo.md` | `apps/*` nunca importa otra app; lo compartido va a `packages/*`; scripts turbo por paquete; cambios de paquete compartido con Changesets. |
| `web-frontend` — Next.js App Router, semántica y accesibilidad en UI | **on match** | `ai-context/rules/web-frontend.md` | Server Components por defecto; elementos nativos/`packages/ui` antes que ARIA; teclado, foco visible, labels y `data-testid` en lo interactivo. |
| `api-graphql` — schema-first, resolvers finos, errores tipados | **on match** | `ai-context/rules/api-graphql.md` | El schema manda; lógica en servicios; nunca exponer errores internos; auth desde el contexto, no desde args. |
| `verification` — Playwright + axe + visual deterministas como gate | **on match** | `ai-context/rules/verification.md` | Datos semilla deterministas, nombres de test por flujo, baselines versionadas, fallas bloquean merge. |
| `security-auth` — WebAuthn, sesión HttpOnly, CSP y step-up | **on demand** | `ai-context/rules/security-auth.md` | Leer siempre al tocar login, sesión, transferencias o headers. Passkeys sobre contraseñas; autorización server-side en cada mutación. |
