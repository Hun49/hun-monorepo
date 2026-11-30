---
name: tdd-workflow
description: Enforces strict Red -> Green -> Refactor test-driven development across API, packages, web, and E2E flows.
---

# Test-Driven Development Workflow

Write or update the test before editing implementation code for every behavior change, endpoint, schema, UI flow, or bugfix.

## The Loop

1. **Red:** Write a minimal failing test describing the exact contract, authorization boundary, edge case, or bug reproduction. Run it and confirm it fails for the expected reason.
2. **Green:** Write the cleanest minimal implementation that satisfies all assertions (no hacks, no speculative abstractions). Run the test and confirm it passes.
3. **Refactor:** Remove duplication, extract typed helpers within owning packages, ensure zero `oxlint`/`oxfmt`/`tsc` warnings, and re-run `pnpm verify`.

## What Must Be Tested

| Change | Required tests | Location |
|---|---|---|
| API route / middleware | Happy path, `400` Zod rejection, `401` anonymous, `403`/`404` cross-user isolation, `X-Request-Id` | `apps/api/test/*.test.ts` (Miniflare) |
| Shared schemas | Valid payloads + boundary failures | `packages/shared/test/*.test.ts` |
| Theme tokens / CSS | Light/Dark key parity + CSS sync verification | `packages/theme/test/*.test.ts` |
| Shared UI primitives | Semantic attributes, `role="alert"` / `<output>`, variants via `renderToStaticMarkup` | `packages/ui/test/*.test.tsx` |
| End-to-end user journeys | Route redirects, form validation, theme toggle, authenticated CRUD | `apps/web/e2e/*.spec.ts` |

## Rules

- Keep Vitest running directly in Miniflare (`@cloudflare/vitest-plugin`) for Workers/D1/R2/KV/DO — never mock away SQL constraints or auth session middleware.
- Use unique test `"cf-connecting-ip"` headers per API test when testing Better Auth rate limiting explicitly (`429`).
- Never report tests as passing unless run after your final edit with 0 skipped or relaxed checks.
