---
paths: ["apps/web/**", "packages/ui/**"]
---

# Web frontend — Next.js, semántica y accesibilidad

> `v1.0` · Actualizado: 2026-12-10
> **Qué es:** Toda pantalla de `apps/web` y todo componente de `packages/ui` cumplen
> WCAG 2.2 AA como piso: elemento nativo o del design system antes que ARIA, teclado y
> foco visible en lo interactivo, nombre accesible en cada control, errores anunciados.
> **Revisar:** ✅ `<button>`/`<a>`/`<input>` nativos o de `packages/ui`, nunca `div` clickeable · ✅ Íconos-botón con nombre accesible · ✅ Input con `<label>` asociado y error vinculado (`aria-describedby`/`aria-live`) · ✅ `data-testid` en todo elemento que un test toca o verifica (no reemplaza el nombre) · ❌ `@click`/`onClick` en `div`/`span`/`img` · ❌ `tabIndex` positivo · ❌ `outline: none` sin foco visible que lo reemplace · ❌ `placeholder` como único label · ❌ Estado comunicado solo con color

## Principios

1. **Server Components por defecto.** `"use client"` solo donde hay estado, eventos o
   efectos de browser. Un Client Component no arrastra al árbol server entero.
2. **Semántica antes que ARIA.** Landmarks (`header`, `main`, `nav`), un solo `h1` por
   página y headings en orden. ARIA solo completa lo que el elemento no resuelve.
3. **El design system manda.** Si `packages/ui` tiene el componente, se usa; un color o
   espaciado fuera de tokens necesita decisión en `docs/ARCHITECTURE.md`, no un hex suelto.
4. **Datos del servidor, estado en el cliente.** Lo que viene de GraphQL se declara en
   la capa de datos; los componentes reciben props tipadas, no fetchean por su cuenta.
   El procedimiento completo de auditoría está en el skill `accessibility`.
