import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { expo } from "@better-auth/expo";
import { createDb, schema } from "@repo/db";
import { betterAuth, type BetterAuthPlugin } from "better-auth";
import { telegram } from "better-auth-telegram";
import type { D1Database } from "@cloudflare/workers-types";

export interface AuthEnv {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  APP_URL: string;
  MOBILE_SCHEME?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_BOT_USERNAME?: string;
}

export function createAuth(env: AuthEnv) {
  const telegramPlugin =
    env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_BOT_USERNAME
      ? [
          telegram({
            botToken: env.TELEGRAM_BOT_TOKEN,
            botUsername: env.TELEGRAM_BOT_USERNAME,
          }),
        ]
      : [];

  // better-auth-telegram v3 declares optional endpoint fields that BetterAuthPlugin's
  // index signature rejects. Cast is limited to this third-party type mismatch.
  const plugins = [expo(), ...(telegramPlugin as unknown as BetterAuthPlugin[])];

  return betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: [env.APP_URL, ...(env.MOBILE_SCHEME ? [`${env.MOBILE_SCHEME}://`] : [])],
    database: drizzleAdapter(createDb(env.DB), { provider: "sqlite", schema }),
    emailAndPassword: { enabled: true },
    plugins,
    advanced: {
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
      database: { joins: true },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
