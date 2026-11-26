---
name: add-auth-flow
description: Use when changing sign-in, sign-up, sessions, protected routes, OAuth providers, or any authentication behavior.
---

# Add an auth flow

## Inputs

Which flow, which provider, and which routes must be protected.

## Steps

1. Change the Better Auth config in `apps/api/src/lib/auth.ts`. Build the instance per request from `c.env` — never at module scope.
2. For a new provider, add credentials as Worker secrets (`wrangler secret put ...`), add them to `.dev.vars.example`, and to GitHub Environments. Never commit real values.
3. Keep `trustedOrigins` in sync with `APP_URL`, and keep Hono CORS `origin` as an explicit allowlist with `credentials: true`.
4. Protect API routes with `requireAuth` from `apps/api/src/middleware/auth.ts`. Protect web routes with `<RequireAuth>`.
5. Use `authClient` from `apps/web/src/lib/auth-client.ts` for all client auth calls. Do not call the Better Auth HTTP endpoints by hand.
6. Add tests: unauthenticated access returns 401; the sign-in/up flow works in Playwright.
7. Update `docs/recipes/cors-and-cookies.md` if origins or cookies change.

## Verification

```bash
pnpm --filter api test
pnpm test:e2e
pnpm verify
npx wrangler deploy --dry-run --config apps/api/wrangler.toml
```

## Common mistakes

- Moving the auth instance to module scope (Workers forbid cross-request I/O).
- Using `origin: "*"` together with credentials.
- Adding a provider secret to `wrangler.toml` instead of a Worker secret.
- Forgetting to add the web origin to `trustedOrigins`, which silently breaks cookies.
- Assuming a session exists without waiting for `isPending` in the web app.
- Navigating to a protected page immediately after sign-in/sign-up without calling `authClient.getSession()` first — the client session state can still be stale and `RequireAuth` will bounce you back to sign-in.
