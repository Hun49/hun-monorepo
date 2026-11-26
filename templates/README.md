# __PROJECT_NAME__

An AI-native monorepo starter: React + Expo frontends, a Hono/Cloudflare backend, security, CI/CD and an instruction layer for coding agents. Free tiers only — no payment card, no Docker.

## Stack

| Area | Choices |
|---|---|
| Web | React, TanStack Router / Query / Table / Form, Tailwind CSS v4, Vite, Zustand, Zod, lucide-react |
| Mobile | Expo + React Native, Expo Router, Uniwind |
| Backend | Hono on Cloudflare Workers |
| Auth | Better Auth (email/password, Expo client, optional Telegram plugin) |
| Data | Drizzle ORM + Cloudflare D1, plus R2, KV, Queues and Durable Objects (SQLite) |
| Monorepo | pnpm workspaces + Turborepo |
| Quality | oxlint + oxfmt, TypeScript strict, Vitest, Playwright |
| Deploy | Wrangler, Cloudflare Workers + Pages |
| Agents | `agent/AGENTS.md`, built-in + installed best-practice skills |

## Quickstart

```bash
pnpm install
cp .env.example .env                 # VITE_API_URL for the web app
pnpm db:migrate:local                # local D1 (Miniflare)
pnpm dev                             # web :5173, api :8787, Expo
pnpm verify                          # typecheck + lint + format + test + build
```

`apps/api/.dev.vars` is generated with a random `BETTER_AUTH_SECRET`. Open http://localhost:5173 to sign up and view a protected page.

## Folder map

| Folder | Read this |
|---|---|
| `apps/web` | [apps/web/README.md](apps/web/README.md) |
| `apps/api` | [apps/api/README.md](apps/api/README.md) |
| `apps/mobile` | [apps/mobile/README.md](apps/mobile/README.md) |
| `packages/shared` | [packages/shared/README.md](packages/shared/README.md) |
| `packages/db` | [packages/db/README.md](packages/db/README.md) |
| `packages/auth` | [packages/auth/README.md](packages/auth/README.md) |
| `packages/cloud` | [packages/cloud/README.md](packages/cloud/README.md) |
| `packages/ui` | [packages/ui/README.md](packages/ui/README.md) |
| `agent` | [agent/README.md](agent/README.md) |
| `infra` | [infra/README.md](infra/README.md) |

## AI agents

Read **`agent/AGENTS.md`** before any work. It requires reading the anti-slop skills first, and requires reading official documentation before any backend, auth, database or Cloudflare task — even when you think you already know it. The report must list the skills and doc URLs used.

## Deploy

1. `npx wrangler login`; replace placeholder D1 ids in `apps/api/wrangler.toml`; create R2 buckets, KV namespace and queue.
2. `wrangler secret put BETTER_AUTH_SECRET` per environment (plus Telegram secrets if enabled).
3. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` to GitHub secrets and create `staging` / `production` environments.
4. Push to `main` — see `infra/README.md`.

MIT © __YEAR__ __GITHUB_USER__
