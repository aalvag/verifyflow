# ai-context — harness de verifyflow

Contexto para agentes (y humanos apurados): convenciones, procedimientos y límites
del proyecto en un solo lugar. Estilo inspirado en el harness de `front-b2b`:
**rules** que se inyectan por `paths:` y **skills** que auto-invocan por descripción.

## Mapa

| Carpeta | Qué es |
|---|---|
| `rules/` | Convenciones por área. `INDEX.md` es el router: dice qué rule leer para cada tarea. |
| `skills/` | Procedimientos paso a paso (`browser-verify`, `accessibility`). Enlazados desde `.agents/skills/` para discovery. |

## Cómo se usa

1. Empezá por `../AGENTS.md` (fuente de verdad del repo).
2. Antes de escribir código, leé la rule cuyo `paths:` matchea el archivo que vas a tocar
   (tabla en `rules/INDEX.md`). En harnesses con inyección, abrir el archivo con
   `Read` trae la rule adjunta; por shell (`cat`) nadie la carga.
3. Si la tarea es un procedimiento (verificar en browser, auditar accesibilidad),
   invocá el skill correspondiente y seguí sus pasos en orden.
4. `docs/` (raíz del repo) tiene el diseño y el plan: `ARCHITECTURE.md` y `ROADMAP.md`.
   Este folder gobierna *cómo* se escribe código; `docs/` gobierna *qué* se construye.

## Mantenimiento

- Una rule nueva nace de un error real o una decisión repetida, no de una preferencia.
- Si una rule deja de cumplirse en el código, se corrige la rule o el código en el
  mismo PR: nunca quedan desalineados en silencio.
- Prioridad si dos rules se solapan: gana la más específica (archivo > carpeta > repo).
