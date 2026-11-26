# Contributing

## Before you start

Read `AGENTS.md` and the skill that matches your task. Follow the required workflow: orient → plan → implement → verify → self-review → report.

## Local setup

```bash
pnpm install
pnpm db:migrate:local
pnpm dev
```

## Rules

- Conventional commits. The `commit-msg` hook enforces the format.
- No force-push, no `--no-verify`.
- One concern per PR. Fill in the PR template, including real verification output.
- Never commit `.dev.vars`, `.env`, tokens, or generated build output.
- Add tests with the code. Never weaken a test to make CI green.
- Update the relevant skill or recipe when you discover a non-obvious pattern.

## Verification

```bash
pnpm verify       # required for every PR
pnpm test:e2e     # required when a user flow changed
```

The `security-review` skill must be completed before requesting review.
