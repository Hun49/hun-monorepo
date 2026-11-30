import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import type { Bindings } from "../types.js";

const bindingsSchema = z.object({
  DB: z.unknown(),
__IF_R2__
  BUCKET: z.unknown(),
__ENDIF_R2__
__IF_KV__
  KV: z.unknown(),
__ENDIF_KV__
__IF_QUEUES__
  QUEUE: z.unknown(),
__ENDIF_QUEUES__
__IF_DURABLE__
  COUNTER: z.unknown(),
__ENDIF_DURABLE__
__IF_AUTH__
  BETTER_AUTH_SECRET: z.string().min(16),
  BETTER_AUTH_URL: z.url(),
  APP_URL: z.url(),
__ENDIF_AUTH__
__IF_NOT_AUTH__
  APP_URL: z.url(),
__ENDIF_NOT_AUTH__
__IF_MOBILE__
  MOBILE_SCHEME: z.string().min(1),
__ENDIF_MOBILE__
  ENVIRONMENT: z.enum(["local", "staging", "production", "test"]),
});

const validatedEnvs = new WeakSet<object>();

export function assertBindings(env: Bindings): void {
  if (validatedEnvs.has(env)) return;
  if (!bindingsSchema.safeParse(env).success) {
    throw new HTTPException(500, { message: "Invalid server configuration" });
  }
  validatedEnvs.add(env);
}
