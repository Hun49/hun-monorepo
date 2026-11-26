---
name: add-api-endpoint
description: Use when adding or changing a Hono route, validation, a Cloudflare binding route, or the typed RPC client. Requires official docs.
---

# Add an API endpoint

## Gate

Read the Hono docs and the relevant Cloudflare page (Workers/D1/R2/KV/Queues/Durable Objects) before editing. Cite the URLs.

## Steps

1. Zod request/response schemas go in `packages/shared/src/schemas/`.
2. Route file in `apps/api/src/routes/<resource>.ts`; use `zValidator` for every input.
3. Keep handlers thin: DB via `@repo/db`, cloud via `@repo/cloud`, auth via `requireAuth`.
4. Register the route by chaining `.route()` on the `api` object in `apps/api/src/app.ts` — chained calls preserve RPC schema types.
5. Add Vitest coverage: success, validation failure, and 401 when protected.
6. Web/mobile use `hc<AppType>()`; never hand-written response types.

## Verification

```bash
pnpm --filter api test
pnpm typecheck
pnpm verify
```

## Common mistakes

- Parsing the body manually instead of `zValidator`.
- Forgetting `requireAuth`.
- Defining types in the client instead of `@repo/shared`.
- Registering on `app` instead of `api`, so the path loses `/api`.
