import type {
  D1Database,
  DurableObjectNamespace,
  KVNamespace,
  Queue,
  R2Bucket,
} from "@cloudflare/workers-types";
import type { Job } from "@repo/cloud/queue";

export interface Bindings {
  DB: D1Database;
  BUCKET: R2Bucket;
  KV: KVNamespace;
  QUEUE: Queue<Job>;
  COUNTER: DurableObjectNamespace;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  APP_URL: string;
  MOBILE_SCHEME: string;
  ENVIRONMENT: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_BOT_USERNAME?: string;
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
