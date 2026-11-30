---
name: add-api-endpoint
description: Step-by-step TDD procedure to add a typed, validated, auth-safe Hono API route exported via api/rpc.
---

# Add an API Endpoint

Read `.agents/skills/tdd-workflow/SKILL.md`, `.agents/skills/docs-first-and-current-apis/SKILL.md`, and `.agents/skills/performance-and-craft/SKILL.md` first.

## Steps

1. **Define Zod schemas (`packages/shared/src/schemas/`):**
   - Add request params/query/body and response schemas and re-export from `packages/shared/src/index.ts`.
2. **Add D1 query helper (`packages/db/src/queries.ts`):**
   - If persistence is needed, select explicit columns, enforce user scoping (`userId`), and index filter keys.
3. **Write failing API test first (`apps/api/test/`):**
   - Test valid request, Zod validation failure (`400`), unauthenticated rejection (`401`), and cross-user isolation (`403`/`404`) where applicable. Run `pnpm --filter api test` (Red).
4. **Implement route (`apps/api/src/routes/<domain>.ts`):**
   - Apply `requireAuth` where protected, `zValidator(...)`, structured JSON errors (`ApiError` / HTTP status), and `c.get("db")` instead of importing/connecting DB directly inside routes.
5. **Mount in `apps/api/src/app.ts`:**
   - Chain `.route("/api/<domain>", ...)` onto `routes` so `apps/api/src/rpc.ts` (`export type AppType = typeof routes`) propagates typed RPC to frontends automatically.
   - Never leak Workers `ReadableStream` or `@cloudflare/workers-types` types in response signatures consumed by `api/rpc`; serialize binary payloads cleanly (e.g. `ArrayBuffer`).
6. **Verify end-to-end (`pnpm verify`):**
   - Confirm API tests turn Green, `typecheck` passes across all packages including `web`/`mobile`, and Worker gzip size stays well below `3 MB`.
