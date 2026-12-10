---
paths: ["packages/verify/**", "**/*.spec.ts", "**/*.e2e.ts"]
---

# Verificación — Playwright + axe + visual como gate de merge

> `v1.0` · Actualizado: 2026-12-10
> **Qué es:** `packages/verify` corre los flujos críticos (login con passkey, crear
> transferencia, historial) con datos semilla deterministas, audita WCAG 2.2 con axe
> y compara capturas. Una falla bloquea el merge: no hay botón "run anyway" en el repo.
> **Revisar:** ✅ Datos semilla fijos (mismos IDs, mismos montos en cada corrida) · ✅ Selectores por rol/label/`data-testid`, nunca por clases de CSS utilitarias frágiles · ✅ Baseline visual actualizada solo con revisión humana del diff · ✅ Falla de a11y crítica/seria = roja · ❌ `waitForTimeout`/sleeps fijos · ❌ Test que depende de la hora, el orden o de otro test · ❌ Screenshot baseline commiteado sin mirar el cambio visual

## Principios

1. **Determinismo sobre velocidad.** Semilla fija y relojes controlados valen más que
   correr rápido y flaky. Un test flaky se arregla o se borra; no se reintenta en CI.
2. **Un test = un flujo de usuario.** Nombres por intención (`user can pay a beneficiary
   with passkey step-up`), no por implementación interna.
3. **Accesibilidad en cada ruta tocada.** Toda pantalla nueva entra a la suite con su
   auditoría axe; "después lo vemos" no existe.
4. **El reporte es el entregable.** Cada corrida deja reporte (HTML/adjuntos) revisable
   desde el PR; el verde silencioso sin evidencia no cuenta. El procedimiento está en
   el skill `browser-verify`.
