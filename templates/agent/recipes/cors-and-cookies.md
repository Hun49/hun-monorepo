# Recipe: CORS, Trusted Origins & Session Cookies

All cross-origin rules live in two places and read from validated Worker `Env`:

1. **Hono CORS (`apps/api/src/app.ts`):**
   - Production & staging allow only the normalized origin from `c.env.APP_URL`.
   - `http://localhost:*` and `http://127.0.0.1:*` are allowed only when `ENVIRONMENT === "local" | "test"`.
   - Set `credentials: true` and expose `X-Request-Id`.
2. **Better Auth (`packages/auth/src/index.ts`):**
   - `trustedOrigins` mirrors `APP_URL` and gates local origins on `ENVIRONMENT === "local" | "test"`.
   - `rateLimit` uses `storage: "database"` backed by Drizzle's `rate_limit` table so limits hold across Worker isolates.
   - `session.cookieCache` reduces repeated D1 session lookups while honoring `BETTER_AUTH_SECRET` and enabled platform clients securely.

Verify cross-origin rules with `apps/api/test/api.test.ts` (`rejects disallowed origins and blocks localhost in production`).
