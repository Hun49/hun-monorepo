import { and, desc, eq, sql } from "drizzle-orm";
import type { Database } from "./client.js";
import { item, user } from "./schema/index.js";

export async function ping(db: Database): Promise<boolean> {
  const row = await db.get<{ ok: number }>(sql`select 1 as ok`);
  return row?.ok === 1;
}

export async function getUserById(db: Database, userId: string) {
  const rows = await db
    .select({ id: user.id, name: user.name, email: user.email })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  return rows[0] ?? null;
}

export async function listUserItems(db: Database, userId: string, limit: number, offset: number) {
  const rows = await db
    .select({
      id: item.id,
      title: item.title,
      note: item.note,
      createdAt: item.createdAt,
    })
    .from(item)
    .where(eq(item.userId, userId))
    .orderBy(desc(item.createdAt), item.id)
    .limit(limit)
    .offset(offset);

  return rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.getTime(),
  }));
}

export async function createUserItem(
  db: Database,
  userId: string,
  input: { title: string; note: string },
) {
  const id = crypto.randomUUID();
  const [created] = await db
    .insert(item)
    .values({ id, userId, title: input.title, note: input.note })
    .returning({
      id: item.id,
      title: item.title,
      note: item.note,
      createdAt: item.createdAt,
    });

  if (!created) throw new Error("Failed to create item");
  return { ...created, createdAt: created.createdAt.getTime() };
}

export async function deleteUserItem(
  db: Database,
  userId: string,
  itemId: string,
): Promise<boolean> {
  const deleted = await db
    .delete(item)
    .where(and(eq(item.id, itemId), eq(item.userId, userId)))
    .returning({ id: item.id });
  return deleted.length > 0;
}
