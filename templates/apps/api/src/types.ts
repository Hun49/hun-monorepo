import type { D1Database, R2Bucket } from "@cloudflare/workers-types";

export interface Bindings {
  DB: D1Database;
  BUCKET: R2Bucket;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  APP_URL: string;
  ENVIRONMENT: string;
}

export interface Session {
  id: string;
  expiresAt: Date;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export interface Variables {
  requestId: string;
  session: Session;
}

export type AppEnv = { Bindings: Bindings; Variables: Variables };
