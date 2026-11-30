import { zValidator } from "@hono/zod-validator";
import { createUserItem, deleteUserItem, listUserItems } from "@repo/db";
import {
  createItemSchema,
  itemParamsSchema,
  itemSchema,
  listItemsResponseSchema,
  paginationQuerySchema,
} from "@repo/shared";
import { Hono } from "hono";
import { notFound } from "../lib/errors.js";
import { requireAuth } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

export const items = new Hono<AppEnv>()
  .use("*", requireAuth)
  .get("/", zValidator("query", paginationQuerySchema), async (c) => {
    const { limit, offset } = c.req.valid("query");
    const rows = await listUserItems(c.get("db"), c.get("session").user.id, limit, offset);
    return c.json(listItemsResponseSchema.parse({ data: rows }));
  })
  .post("/", zValidator("json", createItemSchema), async (c) => {
    const input = c.req.valid("json");
    const created = await createUserItem(c.get("db"), c.get("session").user.id, input);
    return c.json(itemSchema.parse(created), 201);
  })
  .delete("/:id", zValidator("param", itemParamsSchema), async (c) => {
    const { id } = c.req.valid("param");
    const deleted = await deleteUserItem(c.get("db"), c.get("session").user.id, id);
    if (!deleted) throw notFound("Item not found");
    return c.json({ deleted: true });
  });
