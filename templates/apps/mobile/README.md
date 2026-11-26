# apps/mobile

Expo / React Native app using Expo Router and Uniwind (Tailwind CSS v4).

## Commands

```bash
pnpm --filter mobile start    # Expo dev server
pnpm --filter mobile ios
pnpm --filter mobile android
```

## What it uses

- **Expo Router** — file routes in `app/`
- **Uniwind** — `className` styling with Tailwind v4 tokens
- **Better Auth Expo client** — `@better-auth/expo/client` + `expo-secure-store`
- **@repo/shared** — Zod contracts
- **TanStack Query** — server state

## Where things go

| Need | Path |
|---|---|
| Screen | `app/*.tsx` |
| Auth client | `src/lib/auth-client.ts` |
| API client | `src/lib/api.ts` |
| Uniwind setup | `global.css`, `metro.config.js`, `src/uniwind-types.d.ts` |

`EXPO_PUBLIC_API_URL` points to the Worker. Add your app scheme to `trustedOrigins` in `@repo/auth` when using social auth. For Expo or auth changes, read https://docs.expo.dev/ and https://www.better-auth.com/docs first and cite them.
