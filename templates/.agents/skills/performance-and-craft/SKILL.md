---
name: performance-and-craft
description: Ensures lean Cloudflare Worker bundles, fast D1 queries, clean caching headers, and responsive frontend rendering.
---

# Performance & Craft Standards

Design every feature for free-tier headroom, low latency, and crisp ergonomics.

## Backend (Cloudflare Workers, Hono, D1, R2)

- **Worker size budget:** Keep `apps/api` under `3 MB` compressed (`wrangler deploy --dry-run` checks gzip size in CI). Never import React, Vite, Expo, or heavy Node polyfills into `apps/api`.
- **Lean D1 queries:** Put all Drizzle queries in `packages/db/src/queries.ts`. Select explicit columns, avoid N+1 loops (use joins or `db.batch`), add indexes on foreign keys and filter/sort columns (`.index(...)`), and enforce `paginationQuerySchema` (`limit`/`offset`).
- **Cheap hot paths:** Validate Worker bindings once per `Env` object (`WeakSet`), enable Better Auth `session.cookieCache`, and avoid redundant `getSession` calls per request via `c.get("user")`.
- **Caching & security headers:** Return `Cache-Control: private, no-store` and `X-Content-Type-Options: nosniff` on user-private R2 reads; keep Web static assets immutable and `index.html` `no-cache` via `apps/web/public/_headers`.

## Frontend (Web & Mobile)

- **Code split non-home routes:** Load `/items`, `/sign-in`, and `/sign-up` lazily with `lazyRouteComponent` plus explicit `pendingComponent` and `errorComponent` in `apps/web/src/router.tsx`.
- **No theme flash (zero FOUC):** Keep `/theme-init.js` inline-loaded in `<head>` before stylesheet/hydration so `html.dark` is applied before first paint.
- **Typed decoupled RPC:** Import `AppType` only from `api/rpc` (`apps/api/src/rpc.ts`) — never pull `@cloudflare/workers-types` or `ReadableStream` server internals into Web/Mobile `tsconfig.json`.
- **Clean state & rendering:** Avoid sequential network waterfalls (fire independent queries in parallel, invalidate only affected `queryKey` prefixes), keep stable cell helpers outside render closures, and handle `SafeAreaView` + `KeyboardAvoidingView` on Mobile.
