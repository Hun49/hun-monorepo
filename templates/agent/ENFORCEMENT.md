# Enforcement Map

Every rule in `agent/AGENTS.md` falls into one of two clear buckets: mechanically enforced by tooling/CI or reviewed against workflow checklists.

## Mechanically Enforced (Fails Local `pnpm verify`, Hooks, or CI)

| Rule | Enforcer | Config / Location |
|---|---|---|
| Strict TypeScript (`noImplicitAny`, no unused locals) | `tsc --noEmit` via Turborepo | `tsconfig.json` |
| No `any`, a11y (`jsx-a11y`), React hook/component correctness, TypeScript checks | `oxlint .` | `.oxlintrc.json` |
| Consistent code formatting | `oxfmt --check .` | `.oxfmtrc.json` |
| No raw SQL outside `packages/db`, no `console.*` in API | Semgrep | `infra/security/semgrep/rules.yml` |
| No cross-app `@repo/db` imports, no relative cross-app imports | Semgrep | `infra/security/semgrep/rules.yml` |
| No raw hex / Tailwind palette classes in Web/UI source | Semgrep | `infra/security/semgrep/rules.yml` |
| No `dangerouslySetInnerHTML`, no `Cache-Control: public` in API | Semgrep | `infra/security/semgrep/rules.yml` |
| Secret scanning before commit & in CI | secretlint + gitleaks | `.secretlintrc.json`, `infra/security/gitleaks.toml` |
| Committed SQL migrations never edited/deleted (`MD` blocked) | GitHub Actions (`git diff --diff-filter=MD`) | `.github/workflows/ci.yml` |
| Worker bundle size `< 3 MB` gzipped | CI size check (`wrangler deploy --dry-run`) | `.github/workflows/deploy.yml` |
| Light & Dark theme token parity & CSS sync | `@repo/theme` Vitest suite | `packages/theme/test/theme.test.ts` |
| Pre-commit lint + format + secret check | Lefthook | `lefthook.yml` |

## Reviewed Checklist Discipline (Verified in PR Review)

| Expectation | How verified |
|---|---|
| `Red -> Green -> Refactor` TDD cadence | PR description test evidence & test diff |
| Official docs / `.d.ts` files checked before coding | Cited docs/types in PR template (`PULL_REQUEST_TEMPLATE.md`) |
| Minimalist UI & real loading/empty/error states | Playwright E2E + UI review against `.agents/skills/anti-design-slop/SKILL.md` |
| Least-privilege ownership queries (`WHERE user_id = ?`) | Security review against `.agents/skills/security-review/SKILL.md` |
