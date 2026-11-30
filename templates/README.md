# __PROJECT_NAME__

An AI-native monorepo starter: Web & Mobile apps, a Hono/Cloudflare backend, security, CI/CD, and strict coding governance in `.agents/skills/`. Free tiers only — no payment card, no Docker.

## Stack

| Area | Choices |
|---|---|
__IF_WEB__
| Web | React, TanStack Router / Query / Form / Table v9, Tailwind CSS v4, Vite, Zustand, Zod, lucide-react |
__ENDIF_WEB__
__IF_MOBILE__
| Mobile | Expo + React Native, Expo Router, Uniwind (Tailwind v4) |
__ENDIF_MOBILE__
| Backend | Hono on Cloudflare Workers + decoupled `api/rpc` contract |
__IF_AUTH__
| Auth | Better Auth (email/password, D1 rate limiting, session cookie cache, optional Expo / Telegram plugins) |
__ENDIF_AUTH__
| Data | Drizzle ORM + Cloudflare D1 (plus enabled R2 / KV / Queues / SQLite Durable Objects) |
| Theme | `@repo/theme` single `tokens.json` source of truth (Light/Dark + custom `brand` slot) |
| Monorepo | pnpm workspaces (`catalog:`) + Turborepo |
| Quality | `oxlint` + `oxfmt`, TypeScript strict, Vitest (including Miniflare Workers tests), Playwright (optional) |
| Deploy | Wrangler, Cloudflare Workers + Pages (`infra/`, `docs/HANDOFF.md`) |
| Agents | `agent/AGENTS.md` + `CLAUDE.md` + `.agents/skills/` (TDD, anti-hack, minimalist UI, docs-first, performance) |

## Quickstart

```bash
pnpm install
pnpm theme:sync                      # verify/sync Light & Dark CSS tokens
pnpm db:migrate:local                # apply D1 migrations locally
pnpm dev                             # run dev servers
pnpm verify                          # typecheck + lint + format + test + build
```

`apps/api/.dev.vars` is generated with `ENVIRONMENT="local"` and random auth secret. Open http://localhost:5173 (or Expo) to get started.

## Folder map

| Folder | Read this |
|---|---|
__IF_WEB__
| `apps/web` | [apps/web/README.md](apps/web/README.md) |
__ENDIF_WEB__
| `apps/api` | [apps/api/README.md](apps/api/README.md) |
__IF_MOBILE__
| `apps/mobile` | [apps/mobile/README.md](apps/mobile/README.md) |
__ENDIF_MOBILE__
| `packages/shared` | [packages/shared/README.md](packages/shared/README.md) |
| `packages/theme` | [packages/theme/README.md](packages/theme/README.md) |
| `packages/db` | [packages/db/README.md](packages/db/README.md) |
__IF_AUTH__
| `packages/auth` | [packages/auth/README.md](packages/auth/README.md) |
__ENDIF_AUTH__
__IF_CLOUD__
| `packages/cloud` | [packages/cloud/README.md](packages/cloud/README.md) |
__ENDIF_CLOUD__
__IF_WEB__
| `packages/ui` | [packages/ui/README.md](packages/ui/README.md) |
__ENDIF_WEB__
| `agent` | [agent/README.md](agent/README.md) |
| `docs` | [docs/HANDOFF.md](docs/HANDOFF.md) |
| `infra` | [infra/README.md](infra/README.md) |

## AI Agents

Read **`agent/AGENTS.md`** and **`.agents/skills/`** before coding. The constitution mandates `Red -> Green -> Refactor` TDD, inspecting installed `.d.ts` or primary docs before implementing APIs, minimalist semantic-token UI design, and `pnpm verify` after edits.

## Deploy & Handoff

See [docs/HANDOFF.md](docs/HANDOFF.md) for branding setup (`packages/theme/tokens.json`), Cloudflare Workers + Pages setup, GitHub secrets, remote migrations, smoke checks, and D1 Time Travel rollback recovery.

__LICENSE_LABEL__ © __YEAR__ __OWNER__
