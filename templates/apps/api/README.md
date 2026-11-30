# apps/api

Hono Worker. Owns HTTP routing, authentication, and Cloudflare Worker bindings.

## What it uses

- **Hono** with `zValidator`, decoupled RPC export (`apps/api/src/rpc.ts` -> `api/rpc`)
- **Better Auth** via `@repo/auth` (email/password, D1 rate limiting, `cookieCache`, Expo plugin, optional Telegram)
- **@repo/db** for D1 queries, **@repo/cloud** for R2/KV/Queues/Durable Objects
- **Vitest + Cloudflare plugin** (`@cloudflare/vitest-plugin`) for Miniflare Worker-runtime tests

## Commands

```bash
pnpm --filter api dev              # wrangler dev :8787
pnpm --filter api test
pnpm --filter api deploy:staging
pnpm --filter api deploy
```

## Bindings

Defined in `wrangler.toml` and typed in `src/types.ts`:

| Binding | Purpose |
|---|---|
| `DB` | Cloudflare D1 via Drizzle |
| `BUCKET` | Cloudflare R2 uploads |
| `KV` | Edge cache / user-scoped KV data |
| `QUEUE` | Background jobs (consumer in `src/index.ts`) |
| `COUNTER` | SQLite-backed Durable Object from `@repo/cloud` |
| `BETTER_AUTH_SECRET` | Secret, local value in `.dev.vars` |

## Routes

- `GET /api/health` — public D1 connectivity check (`200` ok / `503` degraded)
- `/api/auth/*` — Better Auth handler
- `GET /api/me` — protected current-user profile
- `GET/POST/DELETE /api/items` — protected user-scoped workspace items (`WHERE user_id = ?`)
- `POST/GET /api/uploads` — protected R2 multipart upload (magic-byte checked) & private read
- `GET/PUT /api/cloud/cache/:key` — protected user-scoped KV cache example
- `POST /api/cloud/jobs` — protected queue producer
- `GET /api/cloud/counter/:id` & `POST /api/cloud/counter/:id/increment` — Durable Object example

**Rule:** Inspect `.agents/skills/` and primary docs before modifying routes, auth, or Cloudflare bindings. Keep handlers thin; SQL lives in `@repo/db`, cloud helpers in `@repo/cloud`.
