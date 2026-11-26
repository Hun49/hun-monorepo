import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger as honoLogger } from "hono/logger";
import { secureHeaders } from "hono/secure-headers";
import { createAuth } from "@repo/auth";
import { assertBindings } from "./lib/env.js";
import { onError } from "./middleware/error.js";
import { requestId } from "./middleware/request-id.js";
import { cloud } from "./routes/cloud.js";
import { health } from "./routes/health.js";
import { uploads } from "./routes/uploads.js";
import { users } from "./routes/users.js";
import type { AppEnv } from "./types.js";

function isAllowedOrigin(origin: string, appUrl: string): boolean {
  const allowed = new Set([new URL(appUrl).origin, "http://localhost:5173", "http://localhost:8081"]);
  return allowed.has(origin);
}

const api = new Hono<AppEnv>()
  .all("/auth/*", (c) => createAuth(c.env).handler(c.req.raw))
  .route("/health", health)
  .route("/users", users)
  .route("/uploads", uploads)
  .route("/cloud", cloud);

export function createApp() {
  return new Hono<AppEnv>()
    .use("*", requestId())
    .use("*", secureHeaders())
    .use("*", honoLogger())
    .use("/api/*", async (c, next) => {
      assertBindings(c.env);
      const origin = c.req.header("Origin");
      if (origin !== undefined && !isAllowedOrigin(origin, c.env.APP_URL)) {
        return c.json({ error: { code: "FORBIDDEN", message: "Origin not allowed" } }, 403);
      }
      await next();
      return undefined;
    })
    .use(
      "/api/*",
      cors({
        origin: (origin, c) => origin ?? c.env.APP_URL,
        credentials: true,
        allowHeaders: ["Content-Type", "Authorization", "Cookie", "X-Request-Id"],
        allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        exposeHeaders: ["Set-Cookie", "X-Request-Id"],
      }),
    )
    .onError(onError)
    .notFound((c) =>
      c.json(
        { error: { code: "NOT_FOUND", message: "Route not found", requestId: c.get("requestId") } },
        404,
      ),
    )
    .get("/health", (c) => c.json({ status: "ok" }))
    .route("/api", api);
}

export const app = createApp();
export type AppType = typeof app;
