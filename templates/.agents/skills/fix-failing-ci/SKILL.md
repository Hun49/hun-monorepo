---
name: fix-failing-ci
description: Reproduce and resolve typecheck, oxlint, oxfmt, test, Semgrep, secretlint, or bundle size CI failures without hacks.
---

# Fix Failing CI

Read `.agents/skills/anti-hack/SKILL.md` first. Reproduce the exact failing check locally before editing code.

## Local Reproduction Commands

- **Workspace gate:** `pnpm verify` (`typecheck` + `oxlint .` + `oxfmt --check .` + `turbo run test` + `build`).
- **Theme sync check:** `pnpm theme:sync && pnpm --filter @repo/theme test`.
- **Secrets check:** `pnpm exec secretlint "**/*"`.
- **Semgrep rules:** Run Semgrep using `infra/security/semgrep/rules.yml`.
- **Committed migrations immutability check:** Never edit or delete committed SQL files in `packages/db/migrations/` (CI blocks `M`/`D` diffs). Generate additive migrations with `pnpm db:generate`.
- **Format fix:** `pnpm exec oxfmt --write .`.

Never silence CI by disabling lint rules, adding `any`, loosening assertions, or modifying CI checks to ignore errors.
