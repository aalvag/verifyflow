---
name: accessibility
description: >-
  Implements and audits WCAG 2.2 AA accessibility in VerifyFlow (Next.js/React): native
  semantics before ARIA, accessible names, keyboard and focus management, form labels and
  error announcements, live regions, alt text, and token contrast. Activate whenever creating
  or modifying a component, section, or route, or auditing accessibility.
metadata:
  scope: verifyflow
  audience: dev
  version: "1.0"
---

# accessibility — WCAG 2.2 AA in VerifyFlow

The `web-frontend` rule (`ai-context/rules/web-frontend.md`) is the core policy. This skill is the **procedure**: static diff checks and runtime verification criteria.

## While Writing UI

1. **Native elements or `@verifyflow/ui` first.** Real `<button>`, `<a>`, `<input>`; ARIA only fills gaps native HTML cannot express (never `role="button"` on a `div`).
2. **Accessible name on every control.** Icon-only controls require `aria-label`; remove redundant `aria-label` when visible text already names the control.
3. **Full keyboard operation.** Every interactive element is reachable via `Tab` and operable via `Enter`/`Space`.
4. **Visible focus.** Never use `outline: none` without a clear replacement (`:focus-visible`).
5. **Forms.** `<label>` associated via `htmlFor`/`id`; errors linked via `aria-describedby` + `aria-invalid` + pre-rendered live region (`role="alert"` / `aria-live="polite"`). `placeholder` is never the sole label.
6. **Dynamic announcements.** Status updates, loading states, and confirmations render inside a pre-mounted live region.
7. **Color is never the only signal.** Status badges, errors, and active states always pair color with text or structural indicators.

## Static Diff Check (Before Closing)

```bash
grep -rnE '<(div|span|img|section)[^>]*onClick' apps/web/app apps/web/components packages/ui/src
grep -rnE 'tabIndex=\{[1-9]|outline.*none' apps/web/app apps/web/components packages/ui/src
```

## Sign-Off
Include one of the following in the task report:
- `Accessibility: no findings` — if static checks and `pnpm verify` (`axe-core`) pass with zero `critical`/`serious` violations.
- Or a table `Severity | Criterion | Location | Issue | Fix` for any remaining items.
