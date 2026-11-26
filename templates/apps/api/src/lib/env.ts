import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import type { Bindings } from "../types.js";

const bindingsSchema = z.object({
  DB: z.unknown(),
  BUCKET: z.unknown(),
  KV: z.unknown(),
  QUEUE: z.unknown(),
  COUNTER: z.unknown(),
  BETTER_AUTH_SECRET: z.string().min(16),
  BETTER_AUTH_URL: z.url(),
  APP_URL: z.url(),
  MOBILE_SCHEME: z.string().min(1),
  ENVIRONMENT: z.string().min(1),
});

export function assertBindings(env: Bindings): void {
  if (!bindingsSchema.safeParse(env).success) {
    throw new HTTPException(500, { message: "Invalid server configuration" });
  }
}
