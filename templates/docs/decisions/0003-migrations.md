# ADR 0003 — Append-only migrations

- **Status:** accepted
- **Date:** 2026-11-26

## Context

Multiple developers and agents may apply D1 migrations in different environments. Editing an applied migration makes environments diverge and breaks reproducibility.

## Decision

Migrations are generated with `pnpm db:generate`, reviewed, and appended. Applied migrations are immutable. CI checks that tracked migration files have not changed in a PR.

## Consequences

Schema changes require a second migration when a mistake is found. Local testing must happen before merging. Rollback is a forward migration, never an edit.
