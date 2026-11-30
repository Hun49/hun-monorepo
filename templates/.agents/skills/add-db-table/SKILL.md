---
name: add-db-table
description: Add a Drizzle table, indexes, typed query helpers, and D1 migration tested in Miniflare.
---

# Add a DB Table & Query Helper

Read `.agents/skills/docs-first-and-current-apis/SKILL.md` and `.agents/skills/performance-and-craft/SKILL.md` first.

## Steps

1. **Create schema (`packages/db/src/schema/<table>.ts`):**
   - Use `sqliteTable` from `drizzle-orm/sqlite-core`.
   - Include `userId` foreign key with `{ onDelete: "cascade" }` for user-owned records and declare `.index(...)` on query/sort columns.
   - Re-export from `packages/db/src/schema/index.ts`.
2. **Generate and apply migration:**
   ```bash
   pnpm db:generate
   pnpm db:migrate:local
   ```
   - Never manually edit already-committed SQL migrations (`0000_*`); CI rejects modifications or deletions to committed migrations (`--diff-filter=MD`).
3. **Add typed helpers (`packages/db/src/queries.ts`):**
   - Select explicit columns (`id`, `title`, etc.) and filter by `userId` for multi-tenant ownership.
   - Support bounded pagination (`limit`, `offset`) using `@repo/shared` schemas.
   - Never call `DB.prepare(...)` / `DB.exec(...)` inside `apps/api/src/routes/`.
4. **Add Miniflare test & verify (`pnpm verify`):**
   - `apps/api/test/apply-migrations.ts` automatically loads all Drizzle migrations into test D1 via `readD1Migrations` / `applyD1Migrations`.
   - Test queries through API routes in `apps/api/test/` proving cross-user isolation and constraints.
