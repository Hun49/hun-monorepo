# Production & Client Handoff Runbook — __PROJECT_NAME__

__LICENSE_LABEL__ · Copyright © __YEAR__ __OWNER__

Use this runbook when transferring ownership or launching `__PROJECT_NAME__` to staging and production on Cloudflare.

## 1. Customizing Brand Colors Before Launch

The project ships with a pure white/charcoal Light theme, charcoal/white Dark theme, and a neutral `brand` slot in `packages/theme/tokens.json`:

1. Edit `light.brand`, `light.brand-foreground`, `dark.brand`, and `dark.brand-foreground` in `packages/theme/tokens.json`.
2. Sync CSS tokens across Web and Mobile cleanly:
   ```bash
   pnpm theme:sync
   pnpm verify
   ```

## 2. Cloudflare Resource Provisioning & Secrets

1. Authenticate Wrangler under the target/client Cloudflare account:
   ```bash
   npx wrangler login
   ```
2. Ensure real resource IDs (zero `REPLACE_WITH_*` values) are set in `apps/api/wrangler.toml`:
   - Production + staging D1 `database_id`
   - Production + staging KV `id` (if enabled)
   - R2 bucket names and Queue names (if enabled)
3. Update `APP_URL` and `BETTER_AUTH_URL` inside `apps/api/wrangler.toml` (`[vars]` and `[env.staging.vars]`). Keep `ENVIRONMENT = "production"` at top-level.
4. Set secret values on Cloudflare (never commit `.dev.vars` or `.env`):
   ```bash
   npx wrangler secret put BETTER_AUTH_SECRET
   npx wrangler secret put BETTER_AUTH_SECRET --env staging
   ```
   (Set `TELEGRAM_BOT_TOKEN` / `TELEGRAM_WEBHOOK_SECRET` if Telegram is enabled.)

## 3. GitHub CI/CD Secrets & Environments

In GitHub **Settings -> Secrets and variables -> Actions**:

- Repository secrets: `CLOUDFLARE_API_TOKEN` (D1, Workers Scripts, Workers KV, R2, Pages edit permissions) and `CLOUDFLARE_ACCOUNT_ID`.
- Environments: `staging` and `production`, plus `VITE_API_URL` configured for Web Pages builds.

## 4. Database Migrations & Rollback (D1 Time Travel)

- **Inspect applied status:**
  ```bash
  npx wrangler d1 migrations list <db-name> --remote
  ```
- **Apply forward migrations:** Runs automatically in `.github/workflows/deploy.yml` prior to deploying `apps/api`.
- **Emergency Worker rollback:**
  ```bash
  npx wrangler rollback
  ```
- **Emergency D1 rollback via Time Travel:**
  ```bash
  npx wrangler d1 time-travel info <db-name>
  npx wrangler d1 time-travel restore <db-name> --timestamp=<ISO-TIMESTAMP-BEFORE-INCIDENT>
  ```
  Always restore Worker code matching the restored schema right after D1 Time Travel.

## 5. Post-Deploy Smoke Checks

1. Verify API health (`status: "ok"`, `db: true`, `X-Request-Id` header):
   ```bash
   curl -fsS https://api.example.com/api/health
   ```
2. Verify Web Pages returns `200`, serves `/theme-init.js`, and attaches security headers (`Content-Security-Policy`, `X-Frame-Options: DENY`).
3. Verify auth flow end-to-end (sign up -> private workspace load -> sign out -> `401` on `/api/me`).
