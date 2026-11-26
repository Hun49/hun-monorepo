---
name: deploy-and-rollback
description: Use when deploying to Cloudflare, changing Wrangler config, setting secrets, creating KV/R2/Queue/DO resources, or rolling back.
---

# Deploy and rollback

## Gate

Read the Cloudflare Workers, D1, R2, KV, Queues and Durable Objects pages relevant to the change. Cite them.

## Preflight

```bash
pnpm verify
npx wrangler deploy --dry-run --config apps/api/wrangler.toml   # size < 3 MB
```

Confirm target env, git SHA, D1/R2/KV ids, queue names, and that every secret exists.

## Deploy order

1. Apply D1 migrations first.
2. Create resources: `wrangler d1 create`, `wrangler r2 bucket create`, `wrangler kv namespace create`, `wrangler queues create`.
3. Deploy the Worker: `pnpm deploy:staging` or `pnpm deploy`.
4. Build and deploy Pages: `pnpm deploy:web`.
5. Smoke test `/health`, `/api/auth/get-session`, and one protected route.

## Secrets

`wrangler secret put BETTER_AUTH_SECRET` per environment; Telegram secrets only if the plugin is enabled. Never echo secrets in logs.

## Rollback

Redeploy the last known-good SHA. For a bad migration, add a forward migration — never edit or delete the old one.
