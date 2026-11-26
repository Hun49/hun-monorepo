import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema/index.js";

type D1Like = Parameters<typeof drizzle>[0];

export function createDb(d1: D1Like) {
  return drizzle(d1, { schema, casing: "snake_case" });
}

export type Database = ReturnType<typeof createDb>;
