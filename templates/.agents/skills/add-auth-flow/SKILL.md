---
name: add-auth-flow
description: Safe patterns for extending Better Auth flows, session claims, and route protection across API, Web, and Mobile.
---

# Add an Auth Flow

Read `.agents/skills/docs-first-and-current-apis/SKILL.md` and `.agents/skills/security-review/SKILL.md` first.

## Rules

- Keep all server-side Better Auth setup inside `packages/auth/src/index.ts`.
- Do not add custom password hashing, raw session token cookies, or ad-hoc JWT validation.
- Keep `rateLimit` configured with `storage: "database"` pointing to Drizzle's `rate_limit` table in `packages/db/src/schema/auth.ts`.
- Keep `trustedOrigins` strictly gated on `ENVIRONMENT === "local" | "test"`; production origins must come from `APP_URL`.
__IF_MOBILE__
- Include `expo()` plugin when mobile targets exist and use `@better-auth/expo/client` in `apps/mobile/src/lib/auth-client.ts`.
__ENDIF_MOBILE__
- Generate new Drizzle migrations whenever plugins add schema tables (`pnpm db:generate` + `pnpm db:migrate:local`).
- Verify `401`, `403`, and `429` boundaries via Miniflare tests in `apps/api/test/` before committing.
