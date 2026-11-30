import { drizzleAdapter } from "@better-auth/drizzle-adapter";
__IF_MOBILE__
import { expo } from "@better-auth/expo";
__ENDIF_MOBILE__
import { createDb, schema } from "@repo/db";
import { betterAuth, type BetterAuthPlugin } from "better-auth";
__IF_TELEGRAM__
import { telegram } from "better-auth-telegram";
__ENDIF_TELEGRAM__
import type { D1Database } from "@cloudflare/workers-types";

export interface AuthEnv {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  APP_URL: string;
  ENVIRONMENT: string;
  MOBILE_SCHEME?: string;
__IF_TELEGRAM__
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_BOT_USERNAME?: string;
__ENDIF_TELEGRAM__
}

function buildTrustedOrigins(env: AuthEnv): string[] {
  const origins = [new URL(env.APP_URL).origin];
  if (env.ENVIRONMENT === "local" || env.ENVIRONMENT === "test") {
    origins.push("http://localhost:5173");
__IF_MOBILE__
    origins.push("http://localhost:8081");
__ENDIF_MOBILE__
  }
  if (env.MOBILE_SCHEME) {
    origins.push(`${env.MOBILE_SCHEME}://`);
  }
  return [...new Set(origins)];
}

export function createAuth(env: AuthEnv) {
__IF_MOBILE__
  const basePlugins: BetterAuthPlugin[] = [expo()];
__ENDIF_MOBILE__
__IF_NOT_MOBILE__
  const basePlugins: BetterAuthPlugin[] = [];
__ENDIF_NOT_MOBILE__

__IF_TELEGRAM__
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
  const plugins = [...basePlugins, ...(telegramPlugin as unknown as BetterAuthPlugin[])];
__ENDIF_TELEGRAM__
__IF_NOT_TELEGRAM__
  const plugins = basePlugins;
__ENDIF_NOT_TELEGRAM__

  return betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: buildTrustedOrigins(env),
    database: drizzleAdapter(createDb(env.DB), { provider: "sqlite", schema }),
    emailAndPassword: { enabled: true },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 60,
      storage: "database",
    },
    session: {
      cookieCache: {
        enabled: true,
        maxAge: 5 * 60,
      },
    },
    plugins,
    advanced: {
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
      database: { joins: true },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
