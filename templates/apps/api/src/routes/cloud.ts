__IF_KV_QUEUE__
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
__ENDIF_KV_QUEUE__
__IF_KV__
import { getJson, setJson } from "@repo/cloud/kv";
__ENDIF_KV__
import { Hono } from "hono";
__IF_AUTH__
import { requireAuth } from "../middleware/auth.js";
__ENDIF_AUTH__
import type { AppEnv } from "../types.js";

interface CounterStub {
  increment(amount?: number): Promise<number>;
}

__IF_KV__
const cacheSchema = z.object({
  value: z.record(z.string(), z.unknown()),
  ttl: z.number().int().min(1).max(86400).default(300),
});
__ENDIF_KV__

export const cloud = new Hono<AppEnv>()
__IF_AUTH__
  .use("*", requireAuth)
__ENDIF_AUTH__
__IF_QUEUES__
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
__ENDIF_QUEUES__
__IF_KV__
  .get("/cache/:key", async (c) => {
    const value = await getJson(c.env.KV, c.req.param("key"));
    return value === null ? c.json({ error: "Not found" }, 404) : c.json({ value });
  })
  .put("/cache/:key", zValidator("json", cacheSchema), async (c) => {
    const { value, ttl } = c.req.valid("json");
    await setJson(c.env.KV, c.req.param("key"), value, ttl);
    return c.json({ ok: true });
  })
__ENDIF_KV__
__IF_DURABLE__
  .get("/counter/:id", async (c) => {
    const id = c.env.COUNTER.idFromName(c.req.param("id"));
    const stub = c.env.COUNTER.get(id) as unknown as CounterStub;
    return c.json({ value: await stub.increment() });
  })
__ENDIF_DURABLE__;
