---
name: security-review
description: Threat-model and security checklist for routes, auth, storage, secrets, and headers before merging.
---

# Security Review Checklist

Read `.agents/skills/anti-hack/SKILL.md` first, then audit every item below before approving or merging changes.

## API & Authorization

- [ ] Every non-public route sits behind `requireAuth` and validates ownership (`WHERE user_id = session.user.id`).
- [ ] No unscoped global user/data dump endpoints exist (user identity is exposed strictly via `/api/me`).
- [ ] Request params, query, and JSON bodies use `zValidator` with strict Zod schemas from `@repo/shared`.
- [ ] CORS origins are checked against `APP_URL`, and localhost origins are allowed only when `ENVIRONMENT === "local" | "test"`.
- [ ] Unhandled errors mask internal stacks and still preserve `X-Request-Id`.

__IF_AUTH__
## Authentication & Rate Limiting

- [ ] Better Auth uses `storage: "database"` backed by `rate_limit` table in D1.
- [ ] `trustedOrigins` rejects local origins outside `local` / `test`.
- [ ] Sessions use `session.cookieCache` without exposing secrets to client JS.
__ENDIF_AUTH__

__IF_R2__
## Uploads & Storage

- [ ] Multipart uploads enforce `MAX_UPLOAD_BYTES` via `bodyLimit` + magic-byte and UTF-8 inspection.
- [ ] Object keys are generated exclusively server-side (`${userId}/${uuid}.${ext}`), never trusted from clients.
- [ ] Reads verify ownership prefix and return `Cache-Control: private, no-store` and `X-Content-Type-Options: nosniff`.
__ENDIF_R2__

## Frontend, Secrets & Tooling

- [ ] No `dangerouslySetInnerHTML`, `eval`, or unvalidated external redirects.
__IF_WEB__
- [ ] `apps/web/public/_headers` keeps CSP, `X-Frame-Options: DENY`, and `nosniff` intact; Vite builds use `sourcemap: "hidden"`.
__ENDIF_WEB__
- [ ] `pnpm exec secretlint "**/*"`, Semgrep (`infra/security/semgrep/rules.yml`), and gitleaks pass cleanly.
- [ ] All security-sensitive routes have regression tests proving `401` / `403` / `429` behavior in `apps/api/test/`.
