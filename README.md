# @hun49/create-hun-monorepo

Scaffold an AI-native TypeScript monorepo with dev, security, deployment and agent instructions already wired up. Free tiers only — no payment card, no Docker.

```bash
npx @hun49/create-hun-monorepo my-app
```

## What you get

| Layer | Stack |
|---|---|
| Web | Vite + React 19 + React Router + TanStack Query + Tailwind 4 → Cloudflare Pages |
| API | Hono on Cloudflare Workers with end-to-end typed RPC |
| Data | Cloudflare D1 + Drizzle ORM, generated migrations |
| Auth | Better Auth with the D1 Drizzle adapter (email/password + sessions) |
| Files | Cloudflare R2 with validated uploads |
| Quality | Biome, strict TypeScript, Vitest + Workers plugin, Playwright, Turborepo |
| Security | secretlint, gitleaks, semgrep, `pnpm audit`, Dependabot, pre-commit hooks |
| CI/CD | GitHub Actions → staging + production via Wrangler |
| AI | `AGENTS.md`, 9 OpenCode skills, 2 read-only review agents, recipes and an enforcement map |

## Options

```
-y, --yes          accept all defaults, no prompts
--skip-install     do not run pnpm install
--no-git           do not initialize git or commit
--dry-run          list the files that would be created
-h, --help         show help
```

The project name must be lowercase letters, digits and dashes. The target directory must be empty.

## After scaffolding

```bash
cd my-app
pnpm db:migrate:local   # apply the included migration to local D1
pnpm dev                # web :5173 + api :8787
pnpm verify             # typecheck + lint + test + build
```

`apps/api/.dev.vars` is generated with a random `BETTER_AUTH_SECRET`. Before deploying, replace the placeholder D1 ids in `apps/api/wrangler.toml`, create the R2 buckets, set Worker secrets, and add `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` to GitHub.

## The agent contract

The generated `AGENTS.md` is a short constitution: 12 principles, architecture boundaries, a required 6-step workflow, security rules and a definition of done. Detail lives in `.opencode/skills/*/SKILL.md`, loaded on demand. `rules/ENFORCEMENT.md` maps every rule to its enforcer — a rule without an enforcer is not shipped.

## Develop this CLI

```bash
pnpm install
pnpm build       # tsup → dist/cli.js
pnpm typecheck
pnpm test        # snapshots the generated tree, checks for unresolved tokens
node dist/cli.js demo --dry-run
```

Templates live in `templates/` and are rendered by token substitution (`__PROJECT_NAME__`, etc.). Add files there; keep tokens in mind.

## Publish

```bash
npm login
pnpm build && pnpm test
pnpm publish --access public --provenance --no-git-checks
```

Tag `vX.Y.Z` to trigger `.github/workflows/release.yml`, which builds, tests and publishes with npm provenance.

## License

MIT © 2026 Hun49
