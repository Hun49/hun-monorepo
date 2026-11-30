import type { D1Database } from "@cloudflare/workers-types";
__IF_R2__
import type { R2Bucket } from "@cloudflare/workers-types";
__ENDIF_R2__
__IF_KV__
import type { KVNamespace } from "@cloudflare/workers-types";
__ENDIF_KV__
__IF_QUEUES__
import type { Queue } from "@cloudflare/workers-types";
__ENDIF_QUEUES__
__IF_DURABLE__
import type { DurableObjectNamespace } from "@cloudflare/workers-types";
__ENDIF_DURABLE__
__IF_QUEUES__
import type { Job } from "@repo/cloud/queue";
__ENDIF_QUEUES__
import type { Database } from "@repo/db";

export interface Bindings {
  DB: D1Database;
__IF_R2__
  BUCKET: R2Bucket;
__ENDIF_R2__
__IF_KV__
  KV: KVNamespace;
__ENDIF_KV__
__IF_QUEUES__
  QUEUE: Queue<Job>;
__ENDIF_QUEUES__
__IF_DURABLE__
  COUNTER: DurableObjectNamespace;
__ENDIF_DURABLE__
__IF_AUTH__
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  APP_URL: string;
__ENDIF_AUTH__
__IF_NOT_AUTH__
  APP_URL: string;
__ENDIF_NOT_AUTH__
__IF_MOBILE__
  MOBILE_SCHEME: string;
__ENDIF_MOBILE__
  ENVIRONMENT: "local" | "staging" | "production" | "test";
__IF_TELEGRAM__
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_BOT_USERNAME?: string;
__ENDIF_TELEGRAM__
}

__IF_AUTH__
export interface Session {
  id: string;
  expiresAt: Date;
  user: { id: string; name: string; email: string };
}
__ENDIF_AUTH__

export interface Variables {
  requestId: string;
  db: Database;
__IF_AUTH__
  session: Session;
__ENDIF_AUTH__
}

export type AppEnv = { Bindings: Bindings; Variables: Variables };
