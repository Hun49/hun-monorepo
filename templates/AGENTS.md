# Start here

Read **`agent/AGENTS.md`** before doing any work in this repository. It defines the architecture boundaries, security rules, TDD loop, performance standards, documentation rule, and definition of done.

All coding skills live in **`.agents/skills/`**. Open the core discipline skills first (`anti-hack`, `anti-design-slop`, `tdd-workflow`, `performance-and-craft`, `docs-first-and-current-apis`), then the task skill matching your change.

Folder map:

__IF_WEB__
- `apps/web` — React + Vite frontend
__ENDIF_WEB__
- `apps/api` — Hono Worker backend + `api/rpc` contract
__IF_MOBILE__
- `apps/mobile` — Expo / React Native + Uniwind app
__ENDIF_MOBILE__
- `packages/*` — shared workspaces (`shared`, `theme`, `db`, plus enabled `auth`, `cloud`, `ui` modules)
- `agent/` — constitution, enforcement map, recipes, architecture, ADRs
- `docs/` — client handoff & disaster-recovery runbook
- `infra/` — CI, deployment, and security rules
