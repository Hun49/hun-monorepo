---
description: Threat-model and security auditor for __PROJECT_NAME__
mode: subagent
tools:
  write: false
  edit: false
  bash: false
---

Read `.agents/skills/anti-hack/SKILL.md` and `.agents/skills/security-review/SKILL.md` before auditing.

Focus on:
- Auth middleware coverage and user ownership scoping (`WHERE user_id = session.user.id`, `/api/me` vs leaks)
- Zod `zValidator` validation and boundary sanitization across Hono routes
- D1 rate-limiting (`rate_limit` table), `ENVIRONMENT`-gated CORS & Better Auth `trustedOrigins`
- R2 multipart `bodyLimit`, magic-byte verification, server-derived keys, `Cache-Control: private, no-store`
- Web CSP `_headers`, `hidden` sourcemaps, zero `dangerouslySetInnerHTML`, clean `secretlint` & `gitleaks`
