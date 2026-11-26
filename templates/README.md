# __PROJECT_NAME__

An AI-native TypeScript monorepo: dev → security → deploy, with an instruction layer for coding agents.

## Stack

| Layer | Choice |
|---|---|
| Web | Vite + React 19 + React Router + TanStack Query + Tailwind 4 (Cloudflare Pages) |
| API | Hono on Cloudflare Workers with typed RPC |
| Data | Cloudflare D1 + Drizzle ORM |
| Auth | Better Auth with the D1 Drizzle adapter |
| Files | Cloudflare R2 |
| Quality | Biome, TypeScript strict, Vitest, Playwright, Turborepo |
| Security | secretlint, gitleaks, semgrep, pnpm audit, Dependabot |
| AI | `AGENTS.md` + 9 OpenCode skills + read-only reviewer agents |

Everything runs on free tiers with no payment card. No Docker required.

## Quickstart

```bash
pnpm install
cp .env.example .env          # VITE_API_URL for Vite
# .dev.vars is generated in apps/api for local Worker secrets
pnpm db:migrate:local         # local D1 (Miniflare)
pnpm db:seed:local            # optional demo row
pnpm dev                      # web :5173, api :8787
pnpm verify                   # typecheck + lint + test + build
```

Open http://localhost:5173. Sign up, then visit `/users` to see the protected route.

## Agent instructions

**Read `AGENTS.md` first.** It contains the principles, boundaries, required workflow and definition of done. Procedural detail is in `.opencode/skills/`; load the matching skill for the task.

Rule → enforcer mapping lives in `rules/ENFORCEMENT.md`. A rule without an enforcer is not a rule.

Useful skills:

- `repo-conventions` — start here for any task
- `add-api-endpoint`, `add-db-table`, `add-ui-feature`, `add-auth-flow`, `add-file-upload`
- `security-review` — before every PR
- `deploy-and-rollback`, `fix-failing-ci`

## Deploy

1. `npx wrangler login`
2. Replace the placeholder D1 ids in `apps/api/wrangler.toml` after `wrangler d1 create __PROJECT_NAME__-db` (and `-staging`).
3. Create the R2 buckets: `wrangler r2 bucket create __PROJECT_NAME__-uploads` (and `-staging`).
4. Set secrets: `wrangler secret put BETTER_AUTH_SECRET` per environment.
5. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` to GitHub repository secrets, and create `staging` / `production` environments with approval rules.
6. Push to `main`. See `.github/workflows/deploy.yml` and the `deploy-and-rollback` skill.

## Docs

- `docs/architecture.md` — request flow and boundary rationale
- `docs/decisions/` — architecture decision records
- `docs/recipes/` — copy-paste patterns

## License

MIT © __YEAR__ __GITHUB_USER__
