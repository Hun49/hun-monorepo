---
name: add-db-table
description: Use when adding or changing a D1 table, relation, index, migration, seed row, or repository query.
---

# Add a database table or query

## Inputs

Entity name, fields, relations, and the query the feature needs. Remember D1 is SQLite.

## Steps

1. Define the table in `packages/db/src/schema/<entity>.ts` using `sqliteTable`.
   - Use `integer(name, { mode: "timestamp_ms" })` for dates.
   - Add explicit indexes for foreign keys and filter columns.
   - Define `relations()` when Better Auth joins are enabled or the entity has related rows.
2. Export it from `packages/db/src/schema/index.ts`.
3. Add the read/write function to `packages/db/src/queries.ts`. Routes never import `drizzle-orm` directly.
4. Run `pnpm db:generate`, then read the generated SQL in `packages/db/migrations/` before applying it.
5. Run `pnpm db:migrate:local`. Never edit an applied migration; create a new one instead.
6. If local demo data is needed, append it to `packages/db/seed.sql` using `ON CONFLICT DO NOTHING`.
7. Add a repository test that calls the function against local D1.

## Verification

```bash
pnpm db:generate
pnpm db:migrate:local
pnpm db:seed:local
pnpm --filter @repo/db typecheck
pnpm verify
```

## Common mistakes

- Hand-writing a migration or editing an already-applied one.
- Using PostgreSQL-only types (`uuid`, `timestamptz`, `jsonb`) on D1.
- Missing a foreign-key index.
- Letting a route import `drizzle-orm` or a schema table directly.
- Forgetting to export the table from `schema/index.ts`, so Drizzle cannot see it.
