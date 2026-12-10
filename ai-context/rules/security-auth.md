---
paths: ["**/auth/**", "apps/api/src/**", "apps/web/app/login/**"]
---

# Seguridad y auth — WebAuthn, sesión y headers

> `v1.0` · Actualizado: 2026-12-10 · **On demand:** leer explícitamente antes de tocar
> login, sesión, transferencias o headers de seguridad.
> **Qué es:** Autenticación passwordless con passkeys (WebAuthn/FIDO2), sesión con
> cookie HttpOnly, confirmación step-up para operaciones sensibles y hardening de
> browser (CSP, headers) en la capa web.
> **Revisar:** ✅ Autorización server-side en cada mutación (la UI no es frontera) · ✅ Secuencias de desafío WebAuthn de un solo uso, con expiración · ✅ Cookie de sesión `HttpOnly + Secure + SameSite=Lax` (o más estricta) · ✅ CSP sin `unsafe-inline` donde sea posible · ❌ Token sensible en `localStorage` · ❌ Challenge WebAuthn reutilizable o sin origen validado · ❌ Detalle interno en errores al cliente · ❌ Secretos en el repo (`.env*` va gitignored, siempre)

## Principios

1. **Passkeys primero.** No hay fallback de contraseña que baje el nivel: si el flujo
   es passwordless, todo el flujo lo es, con recovery explícito y auditado.
2. **Step-up para lo irreversible.** Crear/confirmar una transferencia exige
   re-verificación (passkey con `userVerification: required`), no solo sesión activa.
3. **El servidor decide.** Cada resolver autoriza contra el usuario del contexto;
   ocultar botones en la UI es cosmética, nunca control de acceso.
4. **Errores opacos afuera, detalle en logs.** Nada de stacks, SQL ni flags internos
   en respuestas al cliente.
