# CORS and cookies

The web app and the API are different origins (Pages and Workers). Both sides must agree.

## API side

`apps/api/src/app.ts` uses an explicit allowlist derived from `APP_URL` and allows localhost:5173 for development:

```ts
app.use(
  "/api/*",
  cors({
    origin: (origin, c) => origin ?? c.env.APP_URL,
    credentials: true,
    allowHeaders: ["Content-Type", "Authorization", "Cookie", "X-Request-Id"],
    exposeHeaders: ["Set-Cookie", "X-Request-Id"],
  }),
);
```

The origin guard rejects any `Origin` header not in the allowlist. Never replace it with `*`.

## Auth side

`apps/api/src/lib/auth.ts` must list the web origin:

```ts
trustedOrigins: [env.APP_URL],
```

## Web side

`apps/web/src/lib/api.ts` passes `credentials: "include"` to `hc()`. The Better Auth client also sends credentials by default.

## Adding a new origin

1. Add the origin to `isAllowedOrigin()` in `apps/api/src/app.ts`.
2. Add it to `trustedOrigins` in `apps/api/src/lib/auth.ts`.
3. Set `APP_URL` for the target Worker environment.
4. Test the sign-in flow from that origin in Playwright.
