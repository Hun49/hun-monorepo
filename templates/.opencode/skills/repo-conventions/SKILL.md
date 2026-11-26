---
name: repo-conventions
description: Use at the start of any task in this repository to load the folder map, commands, boundaries and the mandatory anti-slop/docs gate.
---

# Repo conventions

## Gate (do this first)

1. Read `.agents/skills/antislop-code/SKILL.md` and `.agents/skills/no-ai-design-slop/SKILL.md`. If they are missing, run `pnpm skills`.
2. For backend, auth, database, Cloudflare, Expo or networking work, open the official docs listed in `agent/AGENTS.md` §5 and keep the exact URLs.
3. Record both in your final report (`Skills:` and `Docs read:` lines).

## Map

| Need | Go to |
|---|---|
| HTTP route / binding | `apps/api/src/routes/` |
| Auth instance | `packages/auth/src/index.ts` |
| DB schema / query / migration | `packages/db/` |
| R2 / KV / Queue / DO helper | `packages/cloud/src/` |
| Zod contract | `packages/shared/src/schemas/` |
| Web page | `apps/web/src/features/` + `apps/web/src/router.tsx` |
| Web form | TanStack Form in `apps/web/src/features/auth/` |
| Web table | TanStack Table in `apps/web/src/features/users/` |
| UI state | `apps/web/src/store/` (Zustand) |
| Expo screen | `apps/mobile/app/` |
| Shared components | `packages/ui/src/` |
| Agent constitution | `agent/AGENTS.md` |
| Rules / recipes / ADRs | `agent/` |
| Built-in skills | `.opencode/skills/` |
| External skills | `.agents/skills/` |

Each folder has a `README.md`. Read it before editing there.

## Commands

`pnpm verify` is typecheck → oxlint → oxfmt check → test → build. Do not invent alternatives. Never use `npm install`.

## Boundaries

- Web/mobile → API through `hc<AppType>()` only. No `@repo/db`, no server auth code.
- API → DB via `@repo/db`, cloud via `@repo/cloud`, auth via `@repo/auth`.
- `packages/shared` stays isomorphic. No React in the Worker, no SQL in routes.

## Gotchas

- `wrangler dev` reads `.dev.vars` from `apps/api`; Vite reads `.env`. Different files.
- D1 is SQLite: use `integer(..., { mode: "timestamp_ms" })` for dates.
- Create the Better Auth instance per request from `c.env`; never at module scope.
- After sign-in/sign-up, call `authClient.getSession()` before navigating to a protected route.
- Hono RPC requires chained `.use()`/`.route()` calls to keep schema types.
- Durable Objects must use the SQLite backend to stay free.
- Free Workers have a 3 MB bundle limit; check `wrangler deploy --dry-run`.
