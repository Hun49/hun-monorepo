import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import type { Bindings } from "../types.js";

const bindingsSchema = z.object({
  DB: z.unknown(),
  BUCKET: z.unknown(),
  BETTER_AUTH_SECRET: z.string().min(16),
  BETTER_AUTH_URL: z.url(),
  APP_URL: z.url(),
  ENVIRONMENT: z.string().min(1),
});

export function assertBindings(env: Bindings): void {
  const result = bindingsSchema.safeParse(env);
  if (!result.success) {
    throw new HTTPException(500, { message: "Invalid server configuration" });
  }
}
