---
name: deploy-and-rollback
description: Deploy Workers + Pages cleanly, apply remote D1 migrations, enforce <3 MB Worker size, smoke-test, and roll back.
---

# Deploy & Rollback Procedure

Consult `.github/workflows/deploy.yml` and `docs/HANDOFF.md` for environment targets and secrets.

## Pre-Deploy Checklist

- [ ] `pnpm verify` passes locally with zero warnings/errors.
- [ ] `apps/api/wrangler.toml` contains real D1/R2/KV/Queue IDs (zero `REPLACE_WITH_*` placeholders).
- [ ] Required Wrangler secrets (`BETTER_AUTH_SECRET`, optional Telegram tokens) are set on staging & production.
- [ ] Worker bundle stays under `3 MB` compressed (`wrangler deploy --dry-run`).

## Deployment Sequence

1. Apply remote D1 migrations first (`wrangler d1 migrations apply ... --remote`).
2. Deploy `apps/api` Worker via `wrangler deploy`.
3. Build & deploy `apps/web` to Cloudflare Pages with production `VITE_API_URL` (`public/_headers` + `/theme-init.js` included).
4. Run post-deploy HTTP smoke checks (`/api/health` returns `200` + `status: "ok"` + `db: true`; web `/` returns `200`).

## Rollback

- **Application Worker rollback:** `wrangler rollback --env production` (restores previous Worker version in seconds).
- **Database rollback (D1 Time Travel):** Inspect bookmark or restore to a timestamp immediately prior to a bad migration (`wrangler d1 time-travel info` / `wrangler d1 time-travel restore <db> --timestamp=<ISO>`), then roll back Worker code to match the schema.
