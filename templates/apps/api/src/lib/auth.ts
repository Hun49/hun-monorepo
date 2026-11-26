import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { createDb, schema } from "@repo/db";
import { betterAuth } from "better-auth";
import type { Bindings } from "../types.js";

export function createAuth(env: Bindings) {
  const db = createDb(env.DB);
  return betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [env.APP_URL],
    database: drizzleAdapter(db, { provider: "sqlite", schema }),
    emailAndPassword: { enabled: true },
    advanced: {
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
      database: { joins: true },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
