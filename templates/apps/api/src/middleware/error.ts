import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { AppError } from "../lib/errors.js";
import { log } from "../lib/logger.js";
import type { AppEnv } from "../types.js";

function statusOf(value: number): 400 | 401 | 404 | 409 | 500 {
  if (value === 400 || value === 401 || value === 404 || value === 409) return value;
  return 500;
}

export function onError(error: Error, c: Context<AppEnv>) {
  const requestId = c.get("requestId") ?? "unknown";

  if (error instanceof AppError) {
    return c.json(
      { error: { code: error.code, message: error.message, requestId } },
      statusOf(error.status),
    );
  }

  if (error instanceof HTTPException) {
    return c.json(
      { error: { code: "HTTP_ERROR", message: error.message, requestId } },
      statusOf(error.status),
    );
  }

  log("error", "Unhandled error", {
    requestId,
    message: error.message,
    stack: c.env.ENVIRONMENT === "local" ? error.stack : undefined,
  });
  return c.json({ error: { code: "INTERNAL", message: "Internal server error", requestId } }, 500);
}
