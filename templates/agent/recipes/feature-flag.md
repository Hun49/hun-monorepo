# Feature flags (zero-cost version)

There is no hosted flag service. Use a Worker var and an explicit schema.

## Steps

1. Add a boolean var to `wrangler.toml` under `[vars]` and under each env you use.
2. Extend `Bindings` in `apps/api/src/types.ts` with the var name.
3. Validate it in `apps/api/src/lib/env.ts`.
4. Expose the flag through a typed route (for example `/api/features`) instead of reading it in the browser.
5. In the web app, fetch flags with TanStack Query and key the UI off the response.

## Rules

- Flags are not access control. Use `requireAuth` and real authorization for anything sensitive.
- Do not put feature flags in `.env` for the browser — the API is the single source of truth.
- Remove the flag and its branch once the rollout is complete.
