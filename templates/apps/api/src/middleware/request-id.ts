import { createMiddleware } from "hono/factory";
import type { AppEnv } from "../types.js";

export function requestId(): ReturnType<typeof createMiddleware<AppEnv>> {
  return createMiddleware<AppEnv>(async (c, next) => {
    const provided = c.req.header("X-Request-Id");
    const id = provided && /^[\w-]{1,64}$/.test(provided) ? provided : crypto.randomUUID();
    c.set("requestId", id);
    c.header("X-Request-Id", id);
    await next();
    c.res.headers.set("X-Request-Id", id);
  });
}
