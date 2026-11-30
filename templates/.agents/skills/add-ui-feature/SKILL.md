---
name: add-ui-feature
description: Build accessible, semantic-themed React features using @repo/theme, @repo/ui, TanStack Router/Query/Form/Table v9.
---

# Add a Web UI Feature

Read `.agents/skills/anti-design-slop/SKILL.md`, `.agents/skills/tdd-workflow/SKILL.md`, and `.agents/skills/docs-first-and-current-apis/SKILL.md` first.

## Steps

1. **Reuse design tokens & `@repo/ui`:**
   - Style strictly with semantic utilities (`bg-background`, `bg-surface`, `text-foreground`, `text-muted-foreground`, `border-border`, `destructive`, `success`, `info`, `warning`, optional `brand`).
   - Use `@repo/ui` (`Button`, `Input`, `Field`, `Card`, `Badge`, `Alert`, `Spinner`, `EmptyState`, `ThemeToggle`). Add shared primitives in `packages/ui` following `components.json`.
2. **Fetch via `api/rpc` (`apps/web/src/lib/api.ts`) + `@repo/shared` schemas:**
   - Validate responses with Zod schemas from `@repo/shared`. Never import `@repo/db` or server env modules.
3. **Wire state, forms, tables & routes with current APIs:**
   - Use `@tanstack/react-query` (`queryKey` arrays + targeted invalidation on mutations).
   - Use `@tanstack/react-form` with `@repo/shared` schemas for inline accessible `<Field error={...}>`.
   - For tabular views, use TanStack Table v9 (`createTableHook`, `tableFeatures`, `createAppColumnHelper`, `row.getAllCells()`, `flexRender`) with stable module-level cell/header helpers.
   - Add routes in `apps/web/src/router.tsx` using `lazyRouteComponent`, `pendingComponent`, and `errorComponent`.
4. **Verify accessibility, theme parity & E2E:**
   - Add unit tests in `packages/ui/test/` or `apps/web/src/**/*.test.ts(x)` and Playwright assertions in `apps/web/e2e/`.
   - Confirm Light, Dark, and System themes + `pnpm verify`.
