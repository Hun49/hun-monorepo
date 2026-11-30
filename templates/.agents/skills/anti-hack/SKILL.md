---
name: anti-hack
description: Enforces clean, direct, maintainable engineering with zero workarounds, suppressions, or fake passes.
---

# Anti-Hack Discipline

Never ship a shortcut, suppression, or fabricated pass. Always find and fix the root cause cleanly.

## Zero-Tolerance Rules

- **No type-system cheats:** Never use `any`, `as unknown as X`, `as never`, `@ts-ignore`, `@ts-expect-error`, `@ts-nocheck`, or oxlint/eslint disable comments to silence errors.
- **No silent catches or stubbed fallbacks:** Never swallow errors with empty `catch {}`, return fake `ok: true` values, or fall back to mock data in production paths.
- **No auth or validation bypasses:** Every protected endpoint validates session ownership (`WHERE user_id = session.user.id`), every request validates input with Zod from `@repo/shared`, and every error returns structured `ApiErrorResponse` + `X-Request-Id`.
- **No duplicate logic:** Extract a single shared helper inside the owning package instead of copy-pasting code across files or apps.
- **No string-built SQL or trusting client paths:** Parameterize via Drizzle in `packages/db/src/queries.ts`. Derive R2 keys, user IDs, timestamps, and permissions on the server.
- **No fake green tests:** Do not relax assertions, skip failing tests, or delete tests to make CI pass. When blocked by missing credentials, bindings, or requirements, report the exact blocker and stop.
