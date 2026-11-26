---
name: fix-failing-ci
description: Use when CI is red, a check fails, or the user asks to make the build green. Enforces a triage order and forbids weakening tests.
---

# Fix failing CI

## Triage order

Run locally, fix in this order, and do not skip ahead:

1. `pnpm typecheck` — type errors cascade into everything else.
2. `pnpm lint` — formatting and lint errors are mechanical.
3. `pnpm test` — unit and Worker-pool tests.
4. `pnpm --filter web build` — bundling errors.
5. Security jobs in `.github/workflows/security.yml` — secrets, SAST, dependencies.
6. `pnpm test:e2e` — only after the above are green.

## Rules

- Never delete a failing test, add `.skip`, change an assertion to be weaker, or disable a check to go green.
- Never use `as any`, `@ts-ignore`, or `biome-ignore` unless the reason is written inline and reviewed.
- Reproduce the failure locally before changing code. Read the full error, not the first line.
- If the failure is intermittent, capture the flaky test name and add a deterministic fix (wait for a condition, seed data, isolate storage).
- If the failure is caused by missing credentials or an external outage, stop and report — do not invent secrets.

## Procedure

1. Copy the exact failing command and error into your notes.
2. Reproduce locally.
3. Identify the root cause in one sentence. If you cannot, say so and ask.
4. Make the smallest fix.
5. Re-run the full `pnpm verify`, not only the failing step.
6. Report every command and its result.

## Common mistakes

- Fixing the symptom shown by the last job instead of the first failing job.
- Reinstalling dependencies to "fix" a type error.
- Updating snapshots without reading the diff.
- Claiming CI is green because the local command passed once.
