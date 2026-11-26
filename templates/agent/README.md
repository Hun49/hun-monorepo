# agent

Everything the AI needs to work in this repo, in one place.

| Path | Purpose |
|---|---|
| `AGENTS.md` | The constitution: principles, workflow, docs rule, anti-slop gate, DoD |
| `ENFORCEMENT.md` | Every rule mapped to an enforcer |
| `architecture.md` | Request flow and boundary rationale |
| `recipes/` | Copy-paste patterns (CORS, errors, pagination, R2, feature flags) |
| `decisions/` | Architecture decision records |

Built-in task skills live in `.opencode/skills/`. External anti-slop and best-practice skills are installed to `.agents/skills/` via `skills-lock.json` (`pnpm skills`).

**Start here:** read `AGENTS.md`, then the folder `README.md` for the area you are changing, then the matching skill. For backend/auth/Cloudflare work, open the official docs listed in `AGENTS.md` and cite them in your report.
