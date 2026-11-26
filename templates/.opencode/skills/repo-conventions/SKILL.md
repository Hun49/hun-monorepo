---
name: repo-conventions
description: Use at the start of any task in this repository to load the map, commands, boundaries and gotchas before making changes.
---

# Repo conventions

## When to use

Every task. Read this skill before opening an editor.

## Map

| Need | Go to |
|---|---|
| HTTP route | `apps/api/src/routes/<resource>.ts` |
| Shared middleware | `apps/api/src/middleware/` |
| Auth instance | `apps/api/src/lib/auth.ts` |
| Zod contract | `packages/shared/src/schemas/` |
| DB schema | `packages/db/src/schema/` |
| DB query | `packages/db/src/queries.ts` |
| Migration | `packages/db/migrations/` (generated, never hand-written) |
| Web page or feature | `apps/web/src/features/<area>/` |
| Shared component | `packages/ui/src/` |
| Agent rules | `AGENTS.md` |
| Procedure | `.opencode/skills/` |
| Pattern example | `docs/recipes/` |

## Commands

Use only the commands in `AGENTS.md` §2. The single verification command is `pnpm verify`.

## Boundaries to respect

- Web → API only through `hc<AppType>()` from `apps/web/src/lib/api.ts`.
- API → DB only through repository functions in `@repo/db`.
- Schemas shared by both sides live in `@repo/shared`.
- No SQL in routes. No React in the Worker. No Node APIs in `shared`.

## Gotchas

- `wrangler dev` reads `.dev.vars`; Vite reads `.env`. They are different files for different runtimes.
- D1 is SQLite: use `integer(..., { mode: "timestamp_ms" })` for dates, not native date columns.
- An auth instance cannot be created at module scope — it must be built per request from `c.env`.
- CORS needs both Hono `cors()` and Better Auth `trustedOrigins`.
- The RPC type is exported from `apps/api/src/index.ts`; if a route disappears from the client, you forgot to register it on `api`.
- Free Workers have a 3 MB bundle limit; check with `wrangler deploy --dry-run`.

## Procedure

1. Read `AGENTS.md` completely.
2. Grep for the closest existing implementation of the thing you are about to add.
3. Load the task-specific skill.
4. Follow the required workflow in `AGENTS.md` §4.
