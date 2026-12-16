---
paths: ["**/auth/**", "apps/api/src/**", "apps/web/app/login/**"]
---

# Security & Auth — WebAuthn, Sessions & Step-Up

> `v1.1` · Updated: 2026-12-15
> **What it is:** Passwordless authentication via passkeys (WebAuthn/FIDO2), `HttpOnly` session cookies, and mandatory passkey step-up confirmation for sensitive transfer mutations.
> **Checklist:** ✅ Server-side authorization on every mutation · ✅ Single-use, expiring WebAuthn challenges · ✅ `HttpOnly + SameSite=Lax` (+ `Secure` in production) session cookies · ✅ Origin/RP ID validation on WebAuthn assertions · ❌ Sensitive tokens in `localStorage` · ❌ Reusable WebAuthn challenges · ❌ Internal stack traces in client errors · ❌ Committed secrets (`.env*` gitignored)

## Principles

1. **Passkeys first.** No password fallback that weakens the auth model: registration and sign-in both use WebAuthn ceremonies.
2. **Step-up for irreversible actions.** Creating a transfer requires a fresh WebAuthn assertion (`userVerification: required`), not just an active session cookie.
3. **Server decides.** Every resolver authorizes against the context session user; client UI state is strictly presentation.
4. **Opaque external errors.** Never leak internal IDs, stack traces, or SQL/store details in GraphQL error responses.
