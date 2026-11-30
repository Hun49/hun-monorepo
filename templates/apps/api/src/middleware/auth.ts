import { createAuth } from "@repo/auth";
import { createMiddleware } from "hono/factory";
import { unauthorized } from "../lib/errors.js";
import type { AppEnv } from "../types.js";

export const requireAuth = createMiddleware<AppEnv>(async (c, next) => {
  const result = await createAuth(c.env).api.getSession({ headers: c.req.raw.headers });
  if (result === null) {
    throw unauthorized();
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
