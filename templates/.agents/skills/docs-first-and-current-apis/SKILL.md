---
name: docs-first-and-current-apis
description: Requires checking primary docs or installed type definitions before coding and bans legacy API patterns for this stack.
---

# Docs-First & Current APIs

Before writing backend, auth, DB, Cloudflare, Router, Form, Table, or Styling code, inspect the installed type definitions (`node_modules/<pkg>/dist/*.d.ts`) or current official docs — even if the API feels familiar.

## Banned Legacy APIs vs Required Patterns

| Area | Banned legacy pattern | Current pattern in this repo |
|---|---|---|
| **TanStack Table v9** | `useReactTable`, `getCoreRowModel()`, `getSortedRowModel()`, `row.getVisibleCells()` without visibility feature | `createTableHook` + `tableFeatures({ rowSortingFeature, sortedRowModel: createSortedRowModel() })` + `createAppColumnHelper` + `row.getAllCells()` + `flexRender` |
| **Tailwind v4 (Web)** | `tailwind.config.js`, `module.exports`, `darkMode: "class"` config files | `@import "tailwindcss";`, `@custom-variant dark (&:where(.dark, .dark *));`, `@theme inline` CSS variables synced from `@repo/theme/tokens.json` |
| **Uniwind (Mobile)** | NativeWind Babel presets, `tailwind.config.js`, unmatched light/dark CSS vars | `global.css` with `@import "tailwindcss"; @import "uniwind"; @layer theme { :root { @variant light { ... } @variant dark { ... } } }` + `Uniwind.setTheme(...)` / `useUniwind()` |
| **Hono RPC types** | Relative `../../../apps/api/src/index` imports across apps | Import `type { AppType }` from `"api/rpc"` (`apps/api/src/rpc.ts`) |
| **Drizzle + D1** | Raw SQL strings in routes/middleware, `select *`, importing `@repo/db` in `apps/web` or `apps/mobile` | Typed Drizzle query helpers in `packages/db/src/queries.ts` + `drizzle-kit generate` |
| **Better Auth** | In-memory-only rate limits, hardcoded localhost origins in prod, missing `rate_limit` table | D1 `rateLimit` (`storage: "database"`), `session.cookieCache`, `ENVIRONMENT`-gated `trustedOrigins`, `@better-auth/expo` when Mobile is enabled |
| **Cloudflare Vitest** | Augmenting `declare module "cloudflare:test" { interface ProvidedEnv }` | Augment global `declare namespace Cloudflare { interface Env extends EnvBindings {} }` (`test/env.d.ts`) + `applyD1Migrations` |
| **Durable Objects** | `new_classes` without `new_sqlite_classes` on free Workers plan | `[[migrations]] new_sqlite_classes = [...]` + `ctx.storage.sql` |

List the exact `.d.ts` files or official documentation URLs verified in your final summary.
