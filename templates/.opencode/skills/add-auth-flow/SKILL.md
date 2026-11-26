---
name: add-auth-flow
description: Use when changing sign-in, sign-up, sessions, Expo native auth, Telegram login, or protected routes. Requires official docs.
---

# Add an auth flow

## Gate

Read `https://www.better-auth.com/docs`, the Expo integration page, and (for Telegram) `https://github.com/vcode-sh/better-auth-telegram` before editing. Cite exact URLs. Do not use memory for Better Auth APIs.

## Steps

1. Edit `packages/auth/src/index.ts`. Build the instance per request from `c.env`; never at module scope.
2. Expo: `expo()` plugin is always enabled. Add the app scheme to `trustedOrigins`; clients use `@better-auth/expo/client` with `expo-secure-store`.
3. Telegram: the plugin is enabled only when `TELEGRAM_BOT_TOKEN` and `TELEGRAM_BOT_USERNAME` exist. Enabling it requires `npx auth@1.7.17 generate`, new Drizzle fields in `packages/db/src/schema/auth.ts`, and a generated migration. Never hand-write the schema fields from memory.
4. Keep Hono CORS and Better Auth `trustedOrigins` in sync. Never use `*` with credentials.
5. Web: use `authClient` from `apps/web/src/lib/auth-client.ts`; after sign-in/up call `authClient.getSession()` before navigating.
6. Mobile: use the Expo auth client; store sessions with SecureStore.
7. Add tests: unauthenticated 401; Playwright sign-up → protected page; Expo typecheck for native changes.

## Verification

```bash
pnpm verify
pnpm test:e2e
npx wrangler deploy --dry-run --config apps/api/wrangler.toml
```

## Common mistakes

- Module-scope auth instance on Workers.
- CORS `*` with credentials, or missing `trustedOrigins` entry for the web origin / mobile scheme.
- Committing Telegram or auth secrets instead of using Worker secrets.
- Navigating before refreshing the client session.
- Guessing plugin options without reading the docs.
