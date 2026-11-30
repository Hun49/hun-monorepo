import { createDb } from "@repo/db";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger as honoLogger } from "hono/logger";
import { secureHeaders } from "hono/secure-headers";
__IF_AUTH__
import { createAuth } from "@repo/auth";
__ENDIF_AUTH__
import { assertBindings } from "./lib/env.js";
import { onError } from "./middleware/error.js";
import { requestId } from "./middleware/request-id.js";
__IF_CLOUD_ROUTE__
import { cloud } from "./routes/cloud.js";
__ENDIF_CLOUD_ROUTE__
import { health } from "./routes/health.js";
__IF_AUTH__
import { items } from "./routes/items.js";
import { me } from "./routes/me.js";
__ENDIF_AUTH__
__IF_R2__
import { uploads } from "./routes/uploads.js";
__ENDIF_R2__
import type { AppEnv, Bindings } from "./types.js";

function isAllowedOrigin(origin: string, env: Bindings): boolean {
  if (origin === "null") return false;
  try {
    const parsedOrigin = new URL(origin).origin;
    const allowed = new Set<string>([new URL(env.APP_URL).origin]);
    if (env.ENVIRONMENT === "local" || env.ENVIRONMENT === "test") {
      allowed.add("http://localhost:5173");
__IF_MOBILE__
      allowed.add("http://localhost:8081");
__ENDIF_MOBILE__
    }
    return allowed.has(parsedOrigin);
  } catch {
    return false;
  }
}

const api = new Hono<AppEnv>()
__IF_AUTH__
  .all("/auth/*", (c) => createAuth(c.env).handler(c.req.raw))
  .route("/me", me)
  .route("/items", items)
__ENDIF_AUTH__
__IF_R2__
  .route("/uploads", uploads)
__ENDIF_R2__
__IF_CLOUD_ROUTE__
  .route("/cloud", cloud)
__ENDIF_CLOUD_ROUTE__
  .route("/health", health);

export function createApp() {
  return new Hono<AppEnv>()
    .use("*", requestId())
    .use("*", secureHeaders())
    .use("*", honoLogger())
    .use("/api/*", async (c, next) => {
      assertBindings(c.env);
      const origin = c.req.header("Origin");
      if (origin !== undefined && !isAllowedOrigin(origin, c.env)) {
        return c.json(
          {
            error: {
              code: "FORBIDDEN",
              message: "Origin not allowed",
              requestId: c.get("requestId"),
            },
          },
          403,
        );
      }
      c.set("db", createDb(c.env.DB));
      await next();
      return undefined;
    })
    .use(
      "/api/*",
      cors({
        origin: (origin, c) => (origin && isAllowedOrigin(origin, c.env) ? origin : undefined),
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
