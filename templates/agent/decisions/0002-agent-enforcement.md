# ADR 0002 — Agent rules are enforced by CI

- **Status:** accepted
- **Date:** 2026-11-26

## Context

An instruction file alone cannot guarantee agent behavior. Models forget rules, optimize for apparent completion, and drift toward patterns from their training data.

## Decision

Every rule in `AGENTS.md` must name an enforcer in `agent/ENFORCEMENT.md`: an automated check, a required evidence artifact, or a human review gate. Rules without an enforcer are not shipped.

## Consequences

Agents must paste real command output before claiming completion. CI rejects security and boundary violations. Skills stay short and procedural; the constitution stays under 250 lines so it survives context limits.

## Alternatives rejected

A single long `AGENTS.md` with all procedures inline (dilutes attention), prompt-only rules (no guarantee), and lint-only enforcement (cannot validate architecture boundaries).
