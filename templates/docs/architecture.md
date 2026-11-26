# Architecture

## Request flow

```text
Browser (apps/web, Cloudflare Pages)
   │  typed RPC via hc<AppType> — credentials: include
   ▼
Worker (apps/api)
   │  middleware: requestId → secureHeaders → logger → origin guard → CORS
   ├─ /health            → packages/db ping (D1)
   ├─ /api/auth/*        → Better Auth handler (D1 via Drizzle adapter)
   ├─ /api/users/*       → requireAuth → packages/db listUsers
   └─ /api/uploads/*     → requireAuth → R2 BUCKET
```

## Why these choices

- **Vite SPA, not Next.js** — Cloudflare Pages serves static files for free with no adapter. The API is a separate Worker, so there is no server-rendering requirement.
- **Hono RPC, not codegen** — `export type AppType = typeof app` gives the web app end-to-end types with no schema generator or CI step.
- **D1 + Drizzle, not Prisma** — D1 is free with no card and runs locally via Miniflare. Drizzle's SQL builder works natively on Workers without a query engine binary.
- **Better Auth, not a hosted auth service** — self-hosted on the same Worker and D1, so there is no second vendor and no monthly bill.
- **Zod in `@repo/shared`, not duplicated** — one schema validates the request on the server and the form on the client.
- **SQL only in `packages/db`** — schema changes and queries have one home, so an agent cannot scatter database logic through routes.

## Boundaries

| From | May import | Must not import |
|---|---|---|
| `apps/web` | `@repo/shared`, `@repo/ui`, type-only `AppType` | `@repo/db`, `apps/api` runtime code |
| `apps/api` | `@repo/db`, `@repo/shared` | React, browser APIs |
| `packages/shared` | `zod` | Node, Workers, React |
| `packages/db` | `drizzle-orm` | Hono, React |

## Local vs deployed

| Concern | Local | Staging / production |
|---|---|---|
| API | `pnpm --filter api dev` (Wrangler, port 8787) | Cloudflare Worker |
| Web | `pnpm --filter web dev` (Vite, port 5173) | Cloudflare Pages |
| DB | Miniflare local D1 | Cloudflare D1 |
| Files | Wrangler local R2 | Cloudflare R2 |
| Secrets | `.dev.vars` (gitignored) | `wrangler secret put` / GitHub Environments |
