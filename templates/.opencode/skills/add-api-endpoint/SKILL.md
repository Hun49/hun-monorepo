---
name: add-api-endpoint
description: Use when adding or changing a Hono route, request validation, error shape, or the typed RPC client consumed by the web app.
---

# Add an API endpoint

## Inputs

Resource name, HTTP method, request shape, response shape, and whether authentication is required.

## Steps

1. Put the request and response Zod schemas in `packages/shared/src/schemas/<resource>.ts` and export them from `schemas/index.ts`.
2. Create or edit `apps/api/src/routes/<resource>.ts`.
   - Use `zValidator("json" | "query" | "param", schema)` for every input.
   - Return typed errors via `apps/api/src/lib/errors.ts` — never expose internal error text.
   - Call repository functions from `@repo/db`; never write SQL in the route.
   - Add `requireAuth` unless the route is deliberately public.
3. Register the route on the `api` object in `apps/api/src/app.ts`. Auth routes are mounted with `api.all("/auth/*", ...)`.
4. Confirm the new path appears in `export type AppType` (the web client is typed from it).
5. Add `apps/api/test/<resource>.test.ts` covering: success, validation failure, and 401 when protected. Use `app.request(url, init, env)` from `cloudflare:test`.
6. If the web app calls it, add a TanStack Query hook under `apps/web/src/features/<area>/api.ts` using `api` from `apps/web/src/lib/api.ts`.

## Verification

```bash
pnpm --filter api test
pnpm typecheck          # proves AppType still compiles in web
pnpm lint
```

Then call the local route with `wrangler dev` and show the response before reporting done.

## Common mistakes

- Parsing the body with `await c.req.json()` instead of `zValidator`.
- Forgetting `requireAuth` on a non-public route.
- Defining a type in `apps/web` instead of importing it from `@repo/shared`.
- Registering the route on `app` instead of `api`, so it is not under `/api`.
- Returning a raw Drizzle object containing fields the response schema does not allow.
