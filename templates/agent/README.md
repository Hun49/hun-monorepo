# agent

Everything the AI needs to work in this repo, in one place.

| Path | Purpose |
|---|---|
| `AGENTS.md` | The constitution: principles, workflow, docs rule, anti-slop gate, DoD |
| `ENFORCEMENT.md` | Every rule mapped to an enforcer |
| `architecture.md` | Request flow and boundary rationale |
| `recipes/` | Copy-paste patterns (CORS, errors, pagination, R2, feature flags) |
| `decisions/` | Architecture decision records |

All bundled anti-hack, anti-design-slop, TDD, docs-first, performance, and task skills live canonically in `.agents/skills/`. Optional external skills can also be added there with `--with-skills`.

**Start here:** read `AGENTS.md`, then the folder `README.md` for the area you are changing, then the matching skill. For backend/auth/Cloudflare work, open the official docs listed in `AGENTS.md` and cite them in your report.
