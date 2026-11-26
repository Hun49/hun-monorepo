# Enforcement map

A rule without an enforcer is a suggestion. Every rule in `agent/AGENTS.md` maps to an automated check, a required evidence artifact, or a human review gate.

| Rule | Enforcer | Trigger |
|---|---|---|
| No `any`, no unused imports | oxlint + `tsc --noEmit` | `pnpm verify`, CI, pre-commit |
| Consistent formatting | `oxfmt --check .` | `pnpm verify`, CI, pre-commit |
| No secrets in code or history | secretlint (pre-commit) + gitleaks (CI) | commit, PR |
| Zod at every boundary | semgrep project rule + PR review | CI, PR |
| No raw SQL outside `packages/db` | semgrep `no-raw-sql-outside-db` | CI |
| No `console.log` in Worker | semgrep `no-console-in-api` | CI |
| Web/mobile may not import db or server auth | semgrep import rules | CI |
| Tests for new routes | Vitest + PR checklist | CI, PR |
| No migration edits | CI migration hash check | PR |
| Worker size under 3 MB | `wrangler deploy --dry-run` assertion | deploy workflow |
| No silent dependency additions | `pnpm-lock.yaml` diff review | PR |
| No force-push / hook bypass | GitHub branch protection | push |
| Conventional commits | lefthook commit-msg hook | commit |
| **Anti-slop gate (P14)** | Required `Skills:` line in the report + reviewer subagent | every task |
| **Official docs for backend/auth (P13)** | Required `Docs read:` line with exact URLs + reviewer subagent | every non-UI task |
| DoD satisfied | PR template + reviewer subagent | PR |
| Stack not replaced | PR review, lockfile diff | PR |
| "Done" has evidence | Required report format in `agent/AGENTS.md` | every task |

## Adding a rule

1. Write the rule in `agent/AGENTS.md` (one sentence, imperative).
2. Choose an enforcer. If none exists, build it or do not add the rule.
3. Add the rule to this table.
4. Add a negative and a positive test fixture if it is a semgrep rule.
