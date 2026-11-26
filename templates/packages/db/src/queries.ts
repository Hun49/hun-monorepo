import { sql } from "drizzle-orm";
import type { Database } from "./client.js";
import { user } from "./schema/index.js";

export async function ping(db: Database): Promise<boolean> {
  const row = await db.get<{ ok: number }>(sql`select 1 as ok`);
  return row?.ok === 1;
}

export async function listUsers(db: Database, limit: number, offset: number) {
  return db
    .select({ id: user.id, name: user.name, email: user.email })
    .from(user)
    .orderBy(user.createdAt)
    .limit(limit)
    .offset(offset);
}
