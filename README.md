# create-hun-monorepo

Scaffold an AI-native TypeScript monorepo with web + mobile frontends, a Hono/Cloudflare backend, security, CI/CD and an instruction layer that forces agents to follow the stack and read real documentation.

```bash
npx create-hun-monorepo my-app
```

## Stack

| Area | Choices |
|---|---|
| Web | React, TanStack Router / Query / Table / Form, Tailwind CSS v4, Vite, Zustand, Zod, lucide-react |
| Mobile | Expo + React Native, Expo Router, Uniwind (Tailwind v4) |
| Backend | Hono on Cloudflare Workers |
| Auth | Better Auth with Expo and optional Telegram plugins |
| Data | Drizzle + D1, plus R2, KV, Queues, SQLite Durable Objects |
| Monorepo | pnpm workspaces + Turborepo |
| Quality | oxlint + oxfmt, TypeScript strict, Vitest, Playwright |
| Deploy | Wrangler, Workers + Pages |
| Agents | `agent/AGENTS.md`, built-in skills, installed best-practice skills |

## What the scaffolder does

1. Copies 130+ template files and substitutes the project name.
2. Runs `pnpm install`.
3. Installs 7 curated skills with `npx skills add` (anti-slop code + UI, Better Auth security, OpenAI security, Node backend patterns, React best practices, general anti-slop).
4. Creates `apps/api/.dev.vars` with a random secret and `.env` files pointed at `:8787`.
5. If Wrangler is logged in, asks whether to create D1/R2/KV/Queue resources (default: all selected) and writes real IDs into `wrangler.toml`.
6. Initializes git and makes the first commit (hooks run and must pass).

## Options

Interactive prompts ask for the platform and features. CI/non-interactive usage:

```
--both             web + mobile + API (default with --yes)
--web              web + API only
--mobile           mobile + API only
--features=a,b     comma list from: auth, r2, kv, queues, durable,
                   telegram, e2e, security, deploy
                   (default: all; mobile forces auth; telegram needs auth)
--create-cloud     create Cloudflare resources if wrangler is logged in
--cloud-resources=a,b  d1,r2,kv,queue or "all" (default: all)

-y, --yes          accept all defaults, no prompts
--skip-install     do not run pnpm install
--no-git           do not initialize git or commit
--skip-skills      do not install external skills
--dry-run          list files that would be created
-h, --help         show help
```

Examples:

```bash
npx create-hun-monorepo my-app --web --features=auth,r2,e2e
npx create-hun-monorepo my-app --mobile --features=auth,durable,security
npx create-hun-monorepo my-app --both --features=auth,kv,queues,deploy
```

## Generated project layout

```text
apps/       web, api, mobile — each with a README.md
packages/   shared, db, auth, cloud, ui — each with a README.md
agent/      AGENTS.md, enforcement map, recipes, decisions, architecture
infra/      CI, deploy and security configuration
```

Root `AGENTS.md` points to `agent/AGENTS.md`. The constitution requires agents to read anti-slop skills before work and official docs before any backend/auth/DB/Cloudflare/Expo task, with both listed in their final report.

## After scaffolding

```bash
cd my-app
pnpm db:migrate:local
pnpm dev          # web :5173, api :8787, Expo
pnpm verify       # typecheck + oxlint + oxfmt + test + build
pnpm test:e2e
```

## Develop this CLI

```bash
pnpm install
pnpm build
pnpm typecheck
pnpm test
node dist/cli.js demo --dry-run
node dist/cli.js demo --yes --skip-install --skip-skills --no-git
```

Templates live in `templates/`. Tokens such as `__PROJECT_NAME__` and conditional blocks (`__IF_AUTH__ ... __ENDIF_AUTH__`) are rendered by `src/render.ts`. Unselected folders are skipped by `src/scaffold.ts`.

## Publish

Push a `vX.Y.Z` tag — `.github/workflows/release.yml` builds, tests and publishes with npm provenance.

MIT © 2026 Hun49
