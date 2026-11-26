# apps/api

Hono Worker. Owns HTTP routing, authentication and all Cloudflare bindings.

## What it uses

- **Hono** with `zValidator`, typed RPC export `AppType`
- **Better Auth** via `@repo/auth` (email/password, Expo plugin, optional Telegram)
- **@repo/db** for D1 queries, **@repo/cloud** for R2/KV/Queues/Durable Objects
- **Vitest + Cloudflare plugin** for Worker-runtime tests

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
| `KV` | Edge cache / small key-value data |
| `QUEUE` | Background jobs (consumer in `src/index.ts`) |
| `COUNTER` | SQLite-backed Durable Object from `@repo/cloud` |
| `BETTER_AUTH_SECRET` | Secret, local value in `.dev.vars` |

## Routes

- `GET /health` — public, checks D1
- `/api/auth/*` — Better Auth handler
- `/api/users` — protected, paginated
- `/api/uploads` — protected R2
- `/api/cache/:key` — KV example
- `POST /api/jobs` — queue producer
- `GET /api/counter/:id` — Durable Object example

**Rule:** never implement or change backend/auth/Cloudflare behavior from memory. Open the official docs listed in `agent/AGENTS.md`, then cite them in your report. Keep route handlers thin; SQL lives in `@repo/db`, cloud helpers in `@repo/cloud`.
