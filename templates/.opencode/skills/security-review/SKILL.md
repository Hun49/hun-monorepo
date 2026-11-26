---
name: security-review
description: Use before declaring any change complete, and for any security, auth, network or dependency task. Enforces the docs gate and anti-slop gate.
---

# Security review

## Gates first

- Read the anti-slop skills in `.agents/skills/` and list them in the report.
- For auth, Cloudflare, database or networking changes, read the official docs listed in `agent/AGENTS.md` §5 and list exact URLs in the report. Never rely on memory here.

## Checklist

1. **Secrets** — no token, password, key or real email in code, tests, fixtures or logs.
2. **Validation** — every route input uses `zValidator` with a schema from `@repo/shared`.
3. **Authorization** — every route except `/health` and `/api/auth/*` uses `requireAuth`.
4. **Output** — responses use declared schemas; no raw ORM rows; no stack traces.
5. **Logging** — structured metadata only. No request bodies, cookies, tokens or PII.
6. **CORS/cookies** — explicit allowlist, `credentials: true`, same origin in Better Auth `trustedOrigins`. Expo scheme included when needed.
7. **Uploads** — key pattern, content-type allowlist, size limit, no client filenames.
8. **Cloud bindings** — KV/Queue/R2/DO access only through `@repo/cloud`; DO uses SQLite backend.
9. **Dependencies** — no new package without approval; lockfile diff understood.
10. **Migrations** — no applied migration edited; no destructive SQL.
11. **Boundaries** — no runtime imports of db/server auth from web/mobile; no SQL in routes.
12. **Evidence** — `pnpm verify` output present, `Skills:` and `Docs read:` lines present.

## Procedure

Read your complete diff. Walk the checklist, fix every failure, re-run verification, and report the results. Never claim a passed item you did not check.
