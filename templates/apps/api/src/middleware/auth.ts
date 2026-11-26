import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import { createAuth } from "../lib/auth.js";
import type { AppEnv } from "../types.js";

export const requireAuth = createMiddleware<AppEnv>(async (c, next) => {
  const result = await createAuth(c.env).api.getSession({ headers: c.req.raw.headers });
  if (result === null) {
    throw new HTTPException(401, { message: "Authentication required" });
  }
  c.set("session", {
    id: result.session.id,
    expiresAt: result.session.expiresAt,
    user: {
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
    },
  });
  await next();
});
