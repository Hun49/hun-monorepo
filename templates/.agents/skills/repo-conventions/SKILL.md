---
name: repo-conventions
description: Workspace map, package boundaries, design tokens, and required engineering commands for __PROJECT_NAME__.
---

# Repository Conventions

## Always Read Before Coding

1. Read `agent/AGENTS.md` and the core skills in `.agents/skills/`:
   - `anti-hack/SKILL.md`
   - `anti-design-slop/SKILL.md`
   - `tdd-workflow/SKILL.md`
   - `performance-and-craft/SKILL.md`
   - `docs-first-and-current-apis/SKILL.md`
2. Open the specific workflow skill matching your task in `.agents/skills/`.

## Package Ownership Map

| Path | Owns | May depend on |
|---|---|---|
| `packages/shared` | Zod contracts & response types | `zod` only |
| `packages/theme` | Single `tokens.json` Light/Dark palette + CSS sync script | stdlib only |
| `packages/db` | Drizzle schema, migrations, typed queries | `@repo/shared`, `drizzle-orm` |
__IF_AUTH__
| `packages/auth` | Better Auth config, D1 adapter, rate limit | `@repo/db`, `better-auth` |
__ENDIF_AUTH__
__IF_CLOUD__
| `packages/cloud` | Typed R2 / KV / Queue / Durable helpers | `hono`, Workers types |
__ENDIF_CLOUD__
__IF_WEB__
| `packages/ui` | `shadcn`-compatible UI primitives & Tailwind variants | `@repo/theme`, `lucide-react`, `clsx`, `tailwind-merge` |
__ENDIF_WEB__
| `apps/api` | Hono routes, middleware, `api/rpc` type export | `@repo/*` |
__IF_WEB__
| `apps/web` | Vite React app, TanStack Router/Query/Form/Table | `@repo/shared`, `@repo/theme`, `@repo/ui`, `type api/rpc` |
__ENDIF_WEB__
__IF_MOBILE__
| `apps/mobile` | Expo Router + Uniwind app | `@repo/shared`, `@repo/theme`, `type api/rpc` |
__ENDIF_MOBILE__

## Key Rules

- All skills live canonically in `.agents/skills/`.
- Always sync theme edits (`packages/theme/tokens.json`) via `pnpm theme:sync`.
- Verify every change cleanly with `pnpm verify` (`typecheck`, `oxlint`, `oxfmt`, `test`, `build`).
