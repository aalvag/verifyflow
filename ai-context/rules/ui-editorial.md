---
paths: ["packages/ui/**", "apps/web/**"]
---

# UI Editorial — Mercury / Stripe Design System

> `v1.0` · Updated: 2026-12-15
> **What it is:** VerifyFlow uses a restrained light editorial aesthetic inspired by Mercury Banking and Stripe Dashboard. Every surface, border, type scale, and color token lives in `packages/ui/src/tokens.ts`.
> **Checklist:** ✅ `#FAFAFA` canvas and `#FFFFFF` surfaces · ✅ Hairline `1px solid #E5E7EB` borders · ✅ `#0F172A` primary ink, `#15803D` ONLY for `COMPLETED` status, `#DC2626` for errors · ✅ `Inter` + `tabular-nums` on monetary amounts + monospace on IDs/accounts · ❌ Drop shadows (`box-shadow`) · ❌ Gradients · ❌ Decorative icons or emojis · ❌ Unregistered hex colors

## Principles

1. **Zero ornamentation.** Never add `box-shadow`, CSS gradients, decorative SVG icons, or emojis. Hierarchy comes from typography, spacing, and `1px` hairline borders.
2. **Strict color discipline.**
   - Canvas: `#FAFAFA` (`tokens.color.canvas`), Surfaces: `#FFFFFF` (`tokens.color.surface`), Hairlines: `#E5E7EB` (`tokens.color.border`).
   - Primary action: `#0F172A` (`tokens.color.accent`) with `#FFFFFF` text.
   - Success (`#15803D` on `#F0FDF4`) is reserved strictly for `COMPLETED` transfer status and completed confirmations.
   - Danger (`#DC2626` on `#FEF2F2`) is reserved for errors and negative balance warnings.
3. **Financial typography.** Use `Inter` (`--font-inter`) for UI copy, `font-variant-numeric: tabular-nums` on every monetary amount, and monospace (`--font-mono`) on account numbers, masked labels, emails, and transfer IDs.
4. **Preserve test & accessibility contracts.** Never remove or alter existing `data-testid` attributes or semantic landmarks (`header`, `aside`, `main`, `nav`, `table`) during visual refactors.
