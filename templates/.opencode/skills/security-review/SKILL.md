---
name: security-review
description: Use before declaring any change complete, and for any task described as a security review, audit, or hardening pass.
---

# Security review

## When to use

Before every PR and after any change touching routes, auth, uploads, dependencies, secrets, or configuration.

## Checklist

1. **Secrets** — no token, password, key or real email in code, tests, fixtures or logs. `.dev.vars` and `.env` are gitignored.
2. **Input validation** — every route input goes through `zValidator` with a schema from `@repo/shared`. No unvalidated `c.req.json()`, params or query strings.
3. **Authorization** — every non-public route has `requireAuth`. Check that new routes were not accidentally left public.
4. **Output** — responses use declared schemas; no raw ORM rows with internal fields; no error stack sent to the client.
5. **Logging** — structured metadata only. No request bodies, cookies, tokens or PII.
6. **CORS and cookies** — explicit origin allowlist, `credentials: true`, and the same origin in Better Auth `trustedOrigins`.
7. **Uploads** — key pattern, content-type allowlist, size limit, no client-controlled filenames.
8. **Dependencies** — no new package without approval; `pnpm-lock.yaml` change is understood; no unknown lifecycle scripts.
9. **Migrations** — no applied migration edited; new SQL reviewed for destructive statements.
10. **Boundaries** — web does not import db; no SQL in routes; no React in the Worker.
11. **Git** — no `--no-verify`, no force-push, no accidental secret in history, conventional commit message.
12. **Evidence** — `pnpm verify` output is present and green.

## Procedure

1. Read your own complete diff, not just the files you remember editing.
2. Walk the checklist and mark each item pass/fail/N-A.
3. For each failure, fix it and re-run verification.
4. Report the checklist results with the final task report. Do not claim an item passed without checking it.

## Common mistakes

- Reviewing only the happy path and ignoring error responses.
- Assuming the framework validates input — it does not unless `zValidator` is used.
- Logging a value "just while debugging".
- Adding a dependency because a one-line utility could be written locally.
