# Architecture

## Request flow

```text
Browser (apps/web, Cloudflare Pages) ─┐
Expo app (apps/mobile) ───────────────┼─ typed RPC via hc<AppType> — credentials: include
                                      ▼
                            Worker (apps/api)
                              middleware: requestId → secureHeaders → logger → origin guard → CORS
                              ├─ /health              → @repo/db ping (D1)
                              ├─ /api/auth/*          → Better Auth (@repo/auth)
                              ├─ /api/users           → requireAuth → @repo/db listUsers
                              ├─ /api/uploads         → requireAuth → R2 via @repo/cloud
                              ├─ /api/cloud/cache/*   → requireAuth → KV via @repo/cloud
                              ├─ /api/cloud/jobs      → requireAuth → Queue producer
                              └─ /api/cloud/counter/* → requireAuth → SQLite Durable Object
```

Queue messages are consumed by the default export in `apps/api/src/index.ts`. The Durable Object class is exported from the same entry so Wrangler can bind it.

## Boundaries

| From | May import | Must not import |
|---|---|---|
| `apps/web` | `@repo/shared`, `@repo/ui`, type-only `AppType` from `apps/api/src/app.ts` | `@repo/db`, `@repo/auth` server code, bindings |
| `apps/mobile` | `@repo/shared`, `@repo/auth` client types only, type-only `AppType` | `@repo/db`, server auth, bindings |
| `apps/api` | `@repo/db`, `@repo/auth`, `@repo/cloud`, `@repo/shared` | React, browser APIs |
| `packages/shared` | zod | Node, Workers, React |
| `packages/cloud` | Workers types | app-level code |

## Local vs deployed

| Concern | Local | Deployed |
|---|---|---|
| API | `wrangler dev` :8787 | Cloudflare Worker |
| Web | `vite` :5173 | Cloudflare Pages |
| Mobile | Expo :8081 | App stores / Expo |
| DB | Miniflare local D1 | Cloudflare D1 |
| Files/cache/jobs/DO | Wrangler local bindings | R2 / KV / Queues / Durable Objects |
| Secrets | `apps/api/.dev.vars` | `wrangler secret put` + GitHub Environments |

All free tiers: no card required. Durable Objects must use the SQLite storage backend.
