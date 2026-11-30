import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";
import { AppError } from "../lib/errors.js";
import { log } from "../lib/logger.js";
import type { AppEnv } from "../types.js";

type ErrorStatus = 400 | 401 | 403 | 404 | 409 | 413 | 415 | 422 | 429 | 500 | 503;

function statusOf(value: number): ErrorStatus {
  if (
    value === 400 ||
    value === 401 ||
    value === 403 ||
    value === 404 ||
    value === 409 ||
    value === 413 ||
    value === 415 ||
    value === 422 ||
    value === 429 ||
    value === 503
  ) {
    return value;
  }
  return 500;
}

export function onError(error: Error, c: Context<AppEnv>) {
  const requestId = c.get("requestId") ?? "unknown";
  c.header("X-Request-Id", requestId);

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

  const isLocal = c.env?.ENVIRONMENT === "local" || c.env?.ENVIRONMENT === "test";
  log("error", "Unhandled error", {
    requestId,
    message: error.message,
    stack: isLocal ? error.stack : undefined,
  });
  return c.json({ error: { code: "INTERNAL", message: "Internal server error", requestId } }, 500);
}
