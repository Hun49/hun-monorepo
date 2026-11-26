# Enforcement map

A rule without an enforcer is a suggestion. Every rule in `AGENTS.md` maps to one of: an automated check, a required evidence artifact, or a human review gate.

| Rule | Enforcer | Trigger |
|---|---|---|
| No `any`, no unused imports | Biome + `tsc --noEmit` | `pnpm verify`, CI, pre-commit |
| No secrets in code or history | secretlint (pre-commit) + gitleaks (CI) | commit, PR |
| Zod at every boundary | semgrep project rule + PR review | CI, PR |
| No raw SQL outside `packages/db` | semgrep `no-raw-sql-outside-db` | CI |
| No `console.log` in Worker | semgrep `no-console-in-api` | CI |
| Web may not import db at runtime | semgrep `no-web-db-import` | CI |
| Tests for new routes | coverage gate + PR checklist | CI, PR |
| No migration edits | CI migration hash check | PR |
| Worker size under 3 MB | `wrangler deploy --dry-run` assertion | deploy workflow |
| No silent dependency additions | `pnpm-lock.yaml` diff review | PR |
| No force-push / hook bypass | GitHub branch protection | push |
| Conventional commits | lefthook commit-msg hook | commit |
| DoD satisfied | PR template + reviewer subagent | PR |
| Stack not replaced | PR review, `pnpm-lock.yaml` diff | PR |
| "Done" has evidence | Required report format in AGENTS.md | every task |

## Adding a rule

1. Write the rule in `AGENTS.md` (one sentence, imperative).
2. Choose an enforcer. If none exists, build it or do not add the rule.
3. Add the rule to this table.
4. Add a negative and a positive test fixture if it is a semgrep rule.
