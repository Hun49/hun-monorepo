# Agent Constitution — __PROJECT_NAME__

Every human or AI contributor works inside a single, verifiable standard built for long-lived client and personal software.

## 1. Non-Negotiable Workflow

1. **Read skills first:** Open the core skills in `.agents/skills/`:
   - `anti-hack/SKILL.md`
   - `anti-design-slop/SKILL.md`
   - `tdd-workflow/SKILL.md`
   - `performance-and-craft/SKILL.md`
   - `docs-first-and-current-apis/SKILL.md`
   Then open the matching workflow skill (`add-api-endpoint`, `add-db-table`, `security-review`, etc.).
2. **Docs & installed types first:** Inspect current docs or `node_modules/<pkg>/dist/*.d.ts` before using TanStack Table v9, Router, Form, Better Auth, Drizzle, Tailwind v4, Uniwind, or Cloudflare APIs. Obsolete patterns in the Banned Legacy APIs table are forbidden.
3. **Strict TDD (`Red -> Green -> Refactor`):** Write a failing Vitest or Playwright test before writing or modifying implementation logic. Never mock away SQL constraints or auth checks in API tests (`apps/api/test/` runs real Miniflare D1/R2/KV/DO bindings).
4. **Smallest clean change:** Extract shared helpers inside the owning package; never duplicate code or add speculative abstractions.

## 2. Hard Boundaries

- **Anti-hack:** Zero `any`, `@ts-ignore`, `@ts-expect-error`, eslint/oxlint disable comments, empty `catch {}`, fake fallback values, raw SQL in routes, or client-supplied object keys/user IDs.
- **Database ownership:** Schema and Drizzle queries live strictly in `packages/db`. Never import `@repo/db` from `apps/web` or `apps/mobile`.
- **Decoupled RPC:** Export API contract types only from `apps/api/src/rpc.ts` (`import type { AppType } from "api/rpc"`). Never pull `@cloudflare/workers-types` or relative `../../../api/src` imports into frontends.
- **Validation everywhere:** Every boundary validates with Zod schemas from `packages/shared`.
- **Minimalist semantic UI:** Use semantic tokens from `packages/theme/tokens.json` (synced with `pnpm theme:sync`) and `@repo/ui` primitives. No raw hex colors or raw Tailwind color scales inside components/views. Keep Light and Dark modes balanced and accessible.
- **Secrets & headers:** Never commit `.dev.vars`, `.env`, or tokens. Keep `X-Request-Id`, `ENVIRONMENT`-gated CORS/origins, D1 rate limits, R2 magic-byte checks, `private, no-store` downloads, and Cloudflare Pages `_headers` intact.

## 3. Definition of Done

1. Regression tests exist and pass cleanly after the final edit (`pnpm verify` passes with 0 oxlint errors/warnings and 0 oxfmt diffs).
2. Relevant docs (`docs/HANDOFF.md`, `agent/architecture.md`, package `README.md`) reflect any contract or infrastructure changes.
3. Final summary reports exact commands run, observed test counts, and the skills/docs read.
