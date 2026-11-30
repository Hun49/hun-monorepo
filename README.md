# create-hun-monorepo

Scaffold a hardened, AI-native TypeScript monorepo with Web + Mobile frontends, Hono/Cloudflare Workers backend, Drizzle + D1, single-source Light/Dark theming, CI/CD, security guardrails, and bundled multi-agent governance in `.agents/skills/`.

```bash
npx create-hun-monorepo my-app
```

## Stack

| Area | Choices |
|---|---|
| Web | React, TanStack Router (`lazyRouteComponent`) / Query / Form / Table v9, Tailwind CSS v4, Vite, Zustand, Zod, lucide-react |
| Mobile | Expo + React Native, Expo Router, Uniwind (Tailwind v4) |
| Backend | Hono on Cloudflare Workers + decoupled `api/rpc` contract |
| Auth | Better Auth (email/password, D1-backed rate limiting, `cookieCache`, Expo + optional Telegram plugin) |
| Data | Drizzle + Cloudflare D1, plus optional R2, KV, Queues, SQLite Durable Objects |
| Theme & UI | `@repo/theme` (`tokens.json` + `pnpm theme:sync`) & minimalist `shadcn`-compatible `@repo/ui` |
| Monorepo | pnpm workspaces (`catalog:`) + Turborepo |
| Quality | `oxlint` + `oxfmt`, TypeScript strict, Vitest + `@cloudflare/vitest-plugin` Miniflare, Playwright, Semgrep, secretlint, gitleaks |
| Deploy | Wrangler, Cloudflare Workers + Pages + D1 Time Travel handoff docs (`docs/HANDOFF.md`) |
| Agents | `agent/AGENTS.md`, `CLAUDE.md`, `.agents/skills/` (TDD, anti-hack, anti-design-slop, docs-first, performance) |

## What the scaffolder does

1. Generates tailored manifests (`package.json`, `pnpm-workspace.yaml` with `catalog:`, root `tsconfig.json`, `LICENSE`, D1 migration journal, cloud routes) and copies platform/feature-gated templates.
2. Creates a clean Light/Dark theme token source (`packages/theme/tokens.json`) + `ErrorBoundary` + Cloudflare Pages `_headers` CSP + zero-FOUC `/theme-init.js`.
3. Generates `apps/api/.dev.vars` (`ENVIRONMENT="local"`, `0600` permissions, random `BETTER_AUTH_SECRET`) and `.env` files pointed at `:8787`.
4. Runs `pnpm install` + `oxfmt --write .`.
5. Optionally initializes Cloudflare D1/R2/KV/Queue resources with named placeholder binding (`REPLACE_WITH_*`) and optionally installs extra remote skills (`--with-skills`).
6. Initializes Git cleanly using `git config user.name` / `--owner` (no hardcoded author attribution).

## Options

```text
  npx create-hun-monorepo [directory] [options]   (use "." for current directory)

  --both                  web + mobile + API (default with --yes)
  --web                   web + API only
  --mobile                mobile + API only
  --features <a,b>        auth, r2, kv, queues, durable, telegram, e2e, security, deploy
  --client                client handoff defaults (proprietary license + interactive owner)
  --license <type>        mit or proprietary (default: mit)
  --owner <name>          copyright / author name (default: git config user.name)
  --create-cloud          create Cloudflare resources via logged-in Wrangler
  --cloud-resources <a,b> d1, r2, kv, queue, or "all" (default: all)
  --with-skills           install optional remote community skills via npx skills add
  --skip-skills           skip external skills (default — offline & compact)
  -y, --yes               accept defaults without prompts
  --skip-install          skip pnpm install and oxfmt
  --no-git                do not initialize git or create initial commit
  --dry-run               list files that would be created
  -v, --version           show version
  -h, --help              show help
```

Examples:

```bash
npx create-hun-monorepo my-app --web --features auth,r2,e2e,security
npx create-hun-monorepo client-portal --web --client --owner "Acme Corp"
npx create-hun-monorepo mobile-app --mobile --features auth,durable,security
```

## Develop this CLI

```bash
pnpm install
pnpm build
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test
pnpm pack --pack-destination /tmp
```

MIT © 2026
