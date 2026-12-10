---
name: browser-verify
description: >-
  Corre y extiende la suite de verificación de browser de VerifyFlow (Playwright + axe-core +
  regresión visual) en packages/verify y en CI. Activar cuando: correr pnpm verify, agregar un
  flujo E2E nuevo (login passkey, crear transferencia), auditar una ruta con axe, actualizar
  baselines visuales, revisar fallas de CI de verificación, o abrir un PR con cambios de UI.
metadata:
  scope: verifyflow
  audience: dev
  version: "1.0"
---

# browser-verify — verificación de browser como gate

La rule `verification` (`ai-context/rules/verification.md`) es el núcleo. Este skill es
el **procedimiento**: cómo correr la suite, agregar un flujo y leer una falla.

## Antes de empezar

1. Leé la rule `verification` (paths de `packages/verify/**` la inyectan con `Read`).
2. Confirmá que la app corre: `pnpm dev` (web) + API, o el preview del PR.
3. Datos semilla: la suite asume la semilla fija del repo (`packages/verify`); si un
   test necesita otro usuario/monto, se agrega a la semilla, no se crea inline.

## Correr

```bash
pnpm verify            # suite completa (cuando exista, Fase 4)
pnpm --filter @verifyflow/verify run verify -- --grep "passkey"
```

Hasta la Fase 4 el comando es un stub que falla a propósito (ver `AGENTS.md`).

## Agregar un flujo nuevo

1. Nombralo por intención de usuario: `user can pay a beneficiary with passkey step-up`.
2. Selectores por rol/label accesible o `data-testid`; nunca clases utilitarias.
3. Esperas por condición (red, texto visible, navegación), jamás `waitForTimeout`.
4. Si la ruta es nueva, agregá su auditoría axe (WCAG 2.2, umbral: cero críticas/serias).
5. Baseline visual: generala, **mirala** (abrí la imagen), recién commiteala.

## Leer una falla

1. **¿Flaky o determinista?** Corré el test solo, dos veces. Si pasa una de dos, es
   flaky: se arregla la espera/determinismo, no se sube el reintento.
2. **¿Diff visual?** Abrí baseline vs. actual lado a lado: ¿el cambio era intencional?
   Si sí, actualizá baseline con revisión en el PR; si no, el código está mal.
3. **¿Axe?** La violación trae selector y ayuda: el fix es semántico (label, contraste
   vía tokens, orden de headings), nunca bajar el umbral ni excluir la regla.
4. Adjuntá el reporte (HTML/screenshots) al PR: el verde sin evidencia no cuenta.

## Cierre

Reportar: checks corridos (E2E/a11y/visual), resultado por tipo, y baselines tocadas.
Si solo corrió una parte (p. ej. sin visual), decirlo explícitamente.
