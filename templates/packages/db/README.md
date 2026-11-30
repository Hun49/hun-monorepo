# @repo/db

Drizzle ORM schema, queries and generated migrations for Cloudflare D1 (SQLite).

## Contents

- `src/schema/` — tables and relations
- `src/queries.ts` — every DB query the apps use
- `src/client.ts` — `createDb(d1)` factory
- `migrations/` — generated SQL; append-only
- `seed.sql` — local-only demo data

## Usage

```ts
import { createDb, listUserItems, schema } from "@repo/db";
const db = createDb(c.env.DB);
```

## Commands

```bash
pnpm db:generate       # after editing src/schema
pnpm db:migrate:local
pnpm db:seed:local
pnpm db:studio
```

Never hand-write or edit an applied migration. All SQL belongs in `packages/db`, never in routes.
