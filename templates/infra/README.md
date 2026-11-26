# infra

Deployment, CI and security configuration.

| Path | Purpose |
|---|---|
| `.github/workflows/ci.yml` | typecheck, oxlint, format check, tests, build, e2e |
| `.github/workflows/security.yml` | gitleaks, semgrep, dependency audit, migration immutability |
| `.github/workflows/deploy.yml` | staging on PRs, production on `main` via Wrangler |
| `security/gitleaks.toml` | secret scanning config |
| `security/semgrep/rules.yml` | project-specific SAST rules |
| `scripts/check-commit-msg.mjs` | conventional commit hook |

GitHub Actions requires the real files under `.github/`; this folder holds the supporting configuration and this map. Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, plus Worker secrets set with `wrangler secret put`.

Staging and production are GitHub environments — add approval rules there before enabling automatic deploys.
