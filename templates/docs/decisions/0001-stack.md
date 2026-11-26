# ADR 0001 — Stack and cost baseline

- **Status:** accepted
- **Date:** 2026-11-26

## Context

We need a starter for AI-assisted development that can go from local dev to production without a payment card and without vendor-specific paid tiers. The agent must be able to use one consistent stack across every generated project.

## Decision

- TypeScript monorepo: pnpm workspaces + Turborepo.
- Web: Vite + React on Cloudflare Pages.
- API: Hono on Cloudflare Workers with typed RPC.
- Data: Cloudflare D1 + Drizzle ORM.
- Auth: Better Auth with the D1 Drizzle adapter.
- Files: Cloudflare R2.
- CI/CD: GitHub Actions + Wrangler.
- Security: secretlint, gitleaks, semgrep, osv-scanner, Dependabot.

## Consequences

Positive: $0 cost on free tiers; one provider for compute, data and storage; local development needs no Docker; end-to-end types without codegen.

Negative: SQLite semantics instead of Postgres; Worker bundle size limit (3 MB); no Durable Objects (paid); hosted email and error reporting are optional add-ons rather than defaults.

## Alternatives rejected

Fly.io and Railway require a card. Vercel Pro and Durable Objects are paid. Prisma on D1 needs a query engine adapter and adds friction. Next.js on Workers needs `@opennextjs/cloudflare` and a heavier build.
