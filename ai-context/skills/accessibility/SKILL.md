---
name: accessibility
description: >-
  Implementa y audita accesibilidad WCAG 2.2 AA en verifyflow (Next.js/React): semántica nativa
  antes que ARIA, nombre accesible, teclado y foco, labels y errores de formulario, live regions,
  alt text y uso de tokens. Activar cuando: accesibilidad, a11y, WCAG, lector de pantalla,
  navegación por teclado, foco, contraste, aria-label, aria-live, alt, label de formulario,
  auditar una pantalla. Usar SIEMPRE al crear o modificar un componente, sección o página.
metadata:
  scope: verifyflow
  audience: dev
  version: "1.0"
---

# accessibility — WCAG 2.2 AA en verifyflow

La rule `web-frontend` (`ai-context/rules/web-frontend.md`) es el núcleo. Este skill es
el **procedimiento**: checklist estático sobre el diff y criterio de cierre.

## Mientras se escribe

1. **Elemento nativo o de `packages/ui` primero.** `<button>`, `<a>`, `<input>` reales;
   ARIA solo completa lo que el elemento no resuelve (nunca `role="button"` en un `div`).
2. **Nombre accesible en todo control.** Botón de ícono: `aria-label` igual a su
   propósito. Texto visible presente + `aria-label` redundante: se quita el redundante.
3. **Teclado completo.** Todo interactivo se alcanza con Tab y se opera con
   Enter/Espacio; Escape cierra diálogos/menús y devuelve el foco al disparador.
4. **Foco visible y no tapado.** Nada de `outline: none` sin reemplazo; elementos fijos
   no tapan el foco al hacer scroll.
5. **Formularios.** `<label>` asociado por `htmlFor`/`id`; error vinculado al campo
   (`aria-describedby`) y anunciado (`aria-invalid` + live region que ya existe en el
   DOM antes del cambio). `placeholder` nunca es el único label.
6. **Cambios dinámicos anunciados.** Resultados, errores y confirmaciones en una live
   region pre-renderizada (`aria-live="polite"` salvo errores urgentes).
7. **Imágenes.** Informativa: `alt` con sentido. Decorativa: `alt=""`. Nunca el slug
   del archivo como alt.
8. **Solo por color, no.** Estado (error, seleccionado, éxito) siempre con texto o
   ícono además del color.

## Revisión estática del diff (antes de cerrar)

```bash
grep -rnE '<(div|span|img|section)[^>]*onClick' apps/web packages/ui
grep -rnE 'tabIndex=\{[1-9]|outline.*none' apps/web packages/ui
```

Recorrer cada match a mano: los tags multilínea no siempre aparecen en una línea.

## Cierre

Una línea obligatoria en el reporte de la tarea:

- `Accesibilidad: sin hallazgos` — si la revisión estática no encontró nada.
- O tabla `Severidad | Criterio | Dónde | Problema | Fix` con lo que quedó.

Verificación en navegador (Lighthouse/axe vía `pnpm verify`) cuando la tarea lo pida
o toque flujos críticos; si no se hizo, se declara. Lighthouse en 100 no prueba
conformidad: el orden de lectura y el sentido del `alt` son revisión manual.
