import { getUserById } from "@repo/db";
import { meResponseSchema } from "@repo/shared";
import { Hono } from "hono";
import { notFound } from "../lib/errors.js";
import { requireAuth } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

export const me = new Hono<AppEnv>().use("*", requireAuth).get("/", async (c) => {
  const profile = await getUserById(c.get("db"), c.get("session").user.id);
  if (profile === null) throw notFound("User profile not found");
  return c.json(meResponseSchema.parse({ user: profile }));
});
