import { zValidator } from "@hono/zod-validator";
import { getJson, setJson } from "@repo/cloud/kv";
import { Hono } from "hono";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import type { AppEnv } from "../types.js";

interface CounterStub {
  increment(amount?: number): Promise<number>;
}

const cacheSchema = z.object({
  value: z.record(z.string(), z.unknown()),
  ttl: z.number().int().min(1).max(86400).default(300),
});

export const cloud = new Hono<AppEnv>()
  .use("*", requireAuth)
  .post(
    "/jobs",
    zValidator(
      "json",
      z.object({ type: z.enum(["ping", "email"]), payload: z.record(z.string(), z.string()) }),
    ),
    async (c) => {
      await c.env.QUEUE.send(c.req.valid("json"));
      return c.json({ queued: true }, 202);
    },
  )
  .get("/cache/:key", async (c) => {
    const value = await getJson(c.env.KV, c.req.param("key"));
    return value === null ? c.json({ error: "Not found" }, 404) : c.json({ value });
  })
  .put("/cache/:key", zValidator("json", cacheSchema), async (c) => {
    const { value, ttl } = c.req.valid("json");
    await setJson(c.env.KV, c.req.param("key"), value, ttl);
    return c.json({ ok: true });
  })
  .get("/counter/:id", async (c) => {
    const id = c.env.COUNTER.idFromName(c.req.param("id"));
    const stub = c.env.COUNTER.get(id) as unknown as CounterStub;
    return c.json({ value: await stub.increment() });
  });
