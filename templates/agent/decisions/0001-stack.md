# 0001 — Stack Choices

## Context

We need one TypeScript monorepo that runs smoothly on free tiers across Web, Mobile, API, auth, relational data, and object/edge storage without Docker or vendor lock-in friction.

## Decision

- **Runtime & HTTP:** Hono on Cloudflare Workers with decoupled RPC contract export (`apps/api/src/rpc.ts`).
- **Database & Migrations:** Drizzle ORM + Cloudflare D1 + SQLite-backed Durable Objects (`new_sqlite_classes` in `wrangler.toml`, supported on Cloudflare Workers free plan).
- **Auth:** Better Auth (`packages/auth`) with Drizzle D1 adapter, D1-backed `rate_limit` throttling, `session.cookieCache`, and optional Expo / Telegram plugins.
- **Web:** React + Vite + TanStack Router (`lazyRouteComponent`), TanStack Query, TanStack Form, TanStack Table v9 (`createTableHook`), Zustand, Tailwind CSS v4.
- **Mobile:** Expo + React Native + Expo Router + Uniwind (`@layer theme` `@variant light` / `@variant dark`).
- **Styling & UI:** `@repo/theme/tokens.json` (Light/Dark + optional `brand` slot synced via `pnpm theme:sync`) and minimalist `shadcn`-compatible `@repo/ui` primitives.
- **Quality:** `oxlint`, `oxfmt`, strict `tsc --noEmit`, Vitest (including Miniflare via `@cloudflare/vitest-plugin`), Playwright, Semgrep, secretlint, gitleaks.

## Consequences

Every package keeps strict ownership boundaries, zero bundler config sprawl (Tailwind v4 + Uniwind CSS-first), and sub-3 MB compressed Worker artifacts.
