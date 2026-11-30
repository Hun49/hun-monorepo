import { ping } from "@repo/db";
import { type HealthResponse, healthResponseSchema } from "@repo/shared";
import { Hono } from "hono";
import { log } from "../lib/logger.js";
import type { AppEnv } from "../types.js";

export const health = new Hono<AppEnv>().get("/", async (c) => {
  const requestId = c.get("requestId");
  let dbHealthy = false;
  try {
    dbHealthy = await ping(c.get("db"));
  } catch (error: unknown) {
    log("warn", "D1 health ping failed", {
      requestId,
      message: error instanceof Error ? error.message : String(error),
    });
  }

  const payload: HealthResponse = {
    status: dbHealthy ? "ok" : "degraded",
    db: dbHealthy,
    requestId,
  };
  return c.json(healthResponseSchema.parse(payload), dbHealthy ? 200 : 503);
});
