import { zValidator } from "@hono/zod-validator";
import { createDb, listUsers } from "@repo/db";
import { listUsersResponseSchema, paginationQuerySchema } from "@repo/shared";
import { Hono } from "hono";
import { requireAuth } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

export const users = new Hono<AppEnv>()
  .use("*", requireAuth)
  .get("/", zValidator("query", paginationQuerySchema), async (c) => {
    const { limit, offset } = c.req.valid("query");
    const rows = await listUsers(createDb(c.env.DB), limit, offset);
    return c.json(listUsersResponseSchema.parse({ data: rows }));
  });
