---
paths: ["apps/web/**", "packages/ui/**"]
---

# Web Frontend — Next.js, Semantics & Accessibility

> `v1.1` · Updated: 2026-12-15
> **What it is:** Every route in `apps/web` and every component in `packages/ui` enforces WCAG 2.2 AA as a baseline: native HTML elements or design-system primitives before ARIA, full keyboard navigation, visible focus, accessible labels, and announced dynamic updates.
> **Checklist:** ✅ Native `<button>`/`<a>`/`<input>` or `@verifyflow/ui` primitives · ✅ Associated `<label>` + `aria-describedby`/`aria-live` errors · ✅ `data-testid` on interactive/asserted elements (without replacing accessible names) · ❌ `onClick` on `div`/`span`/`img` · ❌ Positive `tabIndex` · ❌ `outline: none` without replacement · ❌ `placeholder` as sole label · ❌ State conveyed by color alone

## Principles

1. **Server Components by default.** Add `"use client"` only where browser state, event handlers, or WebAuthn APIs are required.
2. **Semantics before ARIA.** Use landmarks (`header`, `aside`, `main`, `nav`), one `<h1>` per page, and ordered headings. ARIA only fills gaps native elements cannot express.
3. **Design system first.** Use `@verifyflow/ui` components and tokens; see `ai-context/rules/ui-editorial.md` for color, border, and typography rules.
4. **Typed data layer.** GraphQL queries and fragments live in the data layer; UI components receive typed props and never invent ad-hoc fetch wrappers.
   Full audit procedure: `ai-context/skills/accessibility/SKILL.md`.
