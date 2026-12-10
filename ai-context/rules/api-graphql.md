---
paths: ["apps/api/**"]
---

# API GraphQL — schema-first, resolvers finos

> `v1.0` · Actualizado: 2026-12-10
> **Qué es:** El schema GraphQL es el contrato: se diseña antes que el resolver. Los
> resolvers traducen entrada/salida; la lógica de negocio vive en servicios testeables.
> **Revisar:** ✅ Tipos y campos nuevos declarados en el schema con descripción · ✅ Usuario/permiso desde el contexto de la request, nunca desde args del cliente · ✅ Errores de dominio tipados y pacientes (nunca stack traces ni mensajes internos) · ✅ Mutaciones idempotentes o con clave explícita en transferencias · ❌ Resolver que abre DB, hashea o valida reglas de negocio inline · ❌ Campo expuesto "por las dudas" sin consumidor · ❌ N+1 sin dataloader cuando una lista crece

## Principios

1. **Schema-first.** Primero el tipo GraphQL y su semántica (¿puede ser null? ¿quién lo
   ve?), después el resolver. Romper un campo publicado es breaking change: se versiona.
2. **Resolvers finos.** Resolver = validar forma + llamar al servicio + mapear salida.
   Si un resolver pasa de ~20 líneas, la lógica va a un servicio con tests propios.
3. **Authz en el servidor, siempre.** Que la UI oculte un botón no es control de acceso:
   cada query/mutación autoriza contra el usuario del contexto.
4. **Errores para humanos.** Códigos estables (`UNAUTHENTICATED`, `FORBIDDEN`,
   `VALIDATION`) y mensajes seguros; el detalle interno va a logs, no a la respuesta.
