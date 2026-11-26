---
name: fix-failing-ci
description: Use when CI is red or a check fails. Enforces triage order and forbids weakening tests or suppressing lint.
---

# Fix failing CI

## Triage order

1. `pnpm typecheck`
2. `pnpm lint` (oxlint)
3. `pnpm format:check` (oxfmt)
4. `pnpm test`
5. `pnpm build`
6. `pnpm test:e2e`

Reproduce locally, identify the root cause in one sentence, then make the smallest fix. Re-run the full `pnpm verify`.

## Rules

Never delete/skip a test, weaken an assertion, add `as any`, `@ts-ignore`, or `oxlint-ignore` without a written and reviewed reason. Do not reinstall dependencies to "fix" a type error. If credentials or an external outage are the cause, stop and report.

Report every command and its real result.
