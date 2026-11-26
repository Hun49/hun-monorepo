import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
__IF_AUTH__
import { requireAuth } from "../middleware/auth.js";
__ENDIF_AUTH__
import type { AppEnv } from "../types.js";

const uploadSchema = z.object({
  key: z.string().regex(/^[a-zA-Z0-9/_. -]{1,200}$/),
  body: z.base64().max(1_000_000),
  contentType: z.enum(["image/png", "image/jpeg", "image/webp", "text/plain"]),
});

export const uploads = new Hono<AppEnv>()
__IF_AUTH__
  .use("*", requireAuth)
__ENDIF_AUTH__
  .post("/", zValidator("json", uploadSchema), async (c) => {
    const { key, body, contentType } = c.req.valid("json");
    const bytes = Uint8Array.from(atob(body), (character) => character.charCodeAt(0));
    await c.env.BUCKET.put(key, bytes, { httpMetadata: { contentType } });
    return c.json({ key }, 201);
  })
  .get("/:key", async (c) => {
    const key = c.req.param("key");
    const object = await c.env.BUCKET.get(key);
    if (object === null) return c.json({ error: "Not found" }, 404);
    return c.body(await object.arrayBuffer(), 200, {
      "Content-Type": object.httpMetadata?.contentType ?? "application/octet-stream",
      "Cache-Control": "public, max-age=3600",
    });
  });
