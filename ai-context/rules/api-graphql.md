---
paths: ["apps/api/**"]
---

# API GraphQL — Schema-First & Thin Resolvers

> `v1.1` · Updated: 2026-12-15
> **What it is:** The GraphQL schema is the contract: design types and semantics before writing resolvers. Resolvers translate input/output; business logic lives in testable services.
> **Checklist:** ✅ New types/fields declared in the schema · ✅ User identity and authz derived from request context, never client args · ✅ Typed domain errors (never stack traces or internal details) · ✅ Idempotency key enforced on transfer mutations · ❌ Business rules or persistence logic inline in resolvers · ❌ Unused speculative fields · ❌ Unbounded N+1 queries

## Principles

1. **Schema-first.** Define GraphQL types, nullability, and semantics before implementing resolvers. Breaking changes to published fields require explicit versioning.
2. **Thin resolvers.** Resolver = validate shape + delegate to service + map output. If a resolver exceeds ~20 lines, extract logic into a service with unit/integration tests.
3. **Server-side authorization.** Hiding a button in the UI is never access control; every query and mutation authorizes against the authenticated context user.
4. **Safe, stable errors.** Return stable domain error codes (`UNAUTHENTICATED`, `FORBIDDEN`, `VALIDATION`) and human-safe messages; internal details stay in server logs.
