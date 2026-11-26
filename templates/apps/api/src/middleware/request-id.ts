import { createMiddleware } from "hono/factory";
import type { AppEnv } from "../types.js";

export function requestId(): ReturnType<typeof createMiddleware<AppEnv>> {
  return createMiddleware<AppEnv>(async (c, next) => {
    const provided = c.req.header("X-Request-Id");
    c.set("requestId", provided && /^[\w-]{1,64}$/.test(provided) ? provided : crypto.randomUUID());
    c.res.headers.set("X-Request-Id", c.get("requestId"));
    await next();
  });
}
