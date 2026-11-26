---
name: deploy-and-rollback
description: Use when deploying to Cloudflare staging or production, changing Wrangler config, setting secrets, or rolling back a release.
---

# Deploy and rollback

## Preflight

```bash
pnpm verify
pnpm --filter api test
npx wrangler deploy --dry-run --config apps/api/wrangler.toml   # check size < 3 MB
```

Confirm: target environment, current git SHA, D1 database names/IDs, R2 bucket names, and that every required secret exists.

## Deploy order

1. Apply D1 migrations first: `pnpm db:migrate:remote` (or the env-specific Wrangler command).
2. Deploy the API Worker: `pnpm deploy:staging` or `pnpm deploy`.
3. Build and deploy the web app: `pnpm --filter web build && pnpm deploy:web`.
4. Smoke test: `/health` returns `db: true`, `/api/auth/get-session` responds, and the Pages URL loads.
5. Record the SHA and deployment URL in the PR or release notes.

## Secrets

```bash
npx wrangler secret put BETTER_AUTH_SECRET --config apps/api/wrangler.toml
npx wrangler secret put BETTER_AUTH_SECRET --env staging --config apps/api/wrangler.toml
```

Production secrets are set per environment and referenced through GitHub Environments in `.github/workflows/deploy.yml`. Never echo them in logs.

## Rollback

1. Identify the last known-good SHA.
2. Redeploy that SHA with Wrangler (API first, then Pages).
3. Verify `/health` and the affected user flow.
4. If a migration caused the failure, add a forward migration — never edit or delete the old one.
5. Write a short incident note: cause, SHA, rollback SHA, and the follow-up fix.

## Common mistakes

- Deploying code before migrations.
- Using the placeholder `00000000-...` D1 id in production.
- Deploying web before the API exposes the new route.
- Assuming a local `.dev.vars` secret exists remotely.
- Skipping the dry-run and hitting the free plan's 3 MB bundle limit.
