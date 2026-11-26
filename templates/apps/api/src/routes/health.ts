import { createDb, ping } from "@repo/db";
import { type HealthResponse, healthResponseSchema } from "@repo/shared";
import { Hono } from "hono";
import type { AppEnv } from "../types.js";

export const health = new Hono<AppEnv>().get("/", async (c) => {
  const payload: HealthResponse = {
    status: "ok",
    db: await ping(createDb(c.env.DB)),
    requestId: c.get("requestId"),
  };
  return c.json(healthResponseSchema.parse(payload));
});
