---
name: anti-design-slop
description: Enforces minimalist UI design using @repo/theme semantic tokens and @repo/ui primitives across Light and Dark themes.
---

# Anti-Design-Slop UI Discipline

Build calm, sharp, utilitarian interfaces. Never generate generic SaaS bloat or unrequested visual noise.

## Strict Styling Rules

- **Use `@repo/theme` semantic tokens only:** Use `bg-background`, `bg-surface`, `bg-muted`, `text-foreground`, `text-muted-foreground`, `border-border`, `text-destructive`, `bg-success`, `text-info`, `text-warning`, and `bg-brand` / `text-brand-foreground`.
- **No raw colors in UI code:** Never write hardcoded hex colors (`#...`), `rgb(...)`, or raw palette classes (`bg-slate-*`, `text-sky-*`, `border-gray-*`) inside `apps/web` or `packages/ui`. Edit `packages/theme/tokens.json` and run `pnpm theme:sync`.
- **Light & Dark parity:** Light is pure white (`#ffffff`) with dark charcoal ink (`#18181b`) and very light grey surfaces; Dark is dark charcoal (`#141416`) with pure white text (`#ffffff`) and close-to-charcoal grey surfaces. Test every screen in both modes plus `system`.
- **Brand slot stays clean:** Use `brand` / `brand-foreground` only once configured by the project owner in `packages/theme/tokens.json`.
- **Reuse `@repo/ui` primitives first:** Build forms, cards, feedback, and actions from `Button`, `Input`, `Field`, `Card`, `Badge`, `Alert`, `Spinner`, `EmptyState`, and `ThemeToggle`.
- **No decorative slop:** Avoid unnecessary nested cards, gradient text, glowing borders, emoji icons in UI chrome (use `lucide-react`), filler copy, or unrequested metrics banners.
- **Every view handles all 4 states:** Loading (`Spinner`), empty (`EmptyState`), error (`Alert` / `ErrorBoundary`), and populated data, with keyboard focus rings (`focus-visible:ring-2`) and semantic HTML landmarks.
