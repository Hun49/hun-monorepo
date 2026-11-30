# Architecture Overview — __PROJECT_NAME__

```text
__IF_WEB__
apps/web (React + Vite + TanStack + Tailwind v4) ──┐
__ENDIF_WEB__
__IF_MOBILE__
apps/mobile (Expo Router + Uniwind) ───────────────┼──▶ api/rpc (AppType) ──▶ apps/api (Hono Worker)
__ENDIF_MOBILE__
                                                   │                          ├── @repo/shared (Zod)
                                                   │                          ├── @repo/auth (Better Auth)
                                                   │                          ├── @repo/db (Drizzle + D1)
                                                   │                          └── @repo/cloud (R2/KV/Queue/DO)
packages/theme (tokens.json + CSS sync) ───────────┴──▶ Web & Mobile styles + @repo/ui primitives
```

## Core Design Principles

1. **Decoupled RPC boundary (`apps/api/src/rpc.ts`):** Frontends import `type { AppType } from "api/rpc"`. Binary endpoints return serialized `ArrayBuffer` payloads (`StoredObject`) so Workers `ReadableStream` types never pollute Web/Mobile TS builds.
2. **Single-source theme (`packages/theme/tokens.json`):** Light (white + dark charcoal), Dark (dark charcoal + pure white), neutral surfaces, semantic actions (`destructive` red, `success` green, `info` blue, `warning` yellow), and blank `brand` slot sync via `pnpm theme:sync` to Web CSS (`:root`/`.dark` + `@theme`) and Mobile Uniwind (`@variant light`/`@variant dark`).
3. **Request & environment lifecycle (`apps/api`):**
   - `assertBindings(c.env)` validates secrets/bindings once per `Env` object via `WeakSet`.
   - `c.set("db", createDb(c.env.DB))` creates a request-scoped Drizzle handle; `/api/health` checks `SELECT 1` and returns `503` if degraded.
   - `requestIdMiddleware` sets `X-Request-Id` after `await next()`, and `onError` preserves `X-Request-Id` on all unhandled failures.
   - CORS + Better Auth `trustedOrigins` derive from `APP_URL` and permit localhost origins only when `ENVIRONMENT === "local" | "test"`.
4. **Identity & data scoping:**
__IF_AUTH__
   - Better Auth uses Drizzle D1 adapter, D1-backed `rate_limit` throttling (`window: 60, max: 60`), and `session.cookieCache`.
   - Protected routes read session context via `requireAuth`: `GET /api/me` returns only the signed-in profile; `/api/items` scopes every read/create/delete strictly by `userId`.
__ENDIF_AUTH__
__IF_R2__
   - Private uploads enforce `bodyLimit`, magic-byte/UTF-8 content verification, server-derived `${userId}/${uuid}.${ext}` keys, ownership checks (`403`), and `Cache-Control: private, no-store` headers.
__ENDIF_R2__
5. **Frontend craft:**
__IF_WEB__
   - `/theme-init.js` prevents light/dark flash on initial paint; `ErrorBoundary` + pluggable `ErrorReporter` guard React renders; `router.tsx` code-splits non-home routes via `lazyRouteComponent`; `public/_headers` configures CSP, `X-Frame-Options: DENY`, and cache policies; Vite emits `hidden` sourcemaps.
__ENDIF_WEB__
__IF_MOBILE__
   - Mobile screens wrap in `SafeAreaView` + `KeyboardAvoidingView`, read/persist theme via `Uniwind`, and handle session errors cleanly.
__ENDIF_MOBILE__
