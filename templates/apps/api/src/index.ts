__IF_DURABLE__
import { Counter } from "@repo/cloud/durable";
__ENDIF_DURABLE__
__IF_QUEUES__
import type { MessageBatch } from "@cloudflare/workers-types";
import type { Job } from "@repo/cloud/queue";
__ENDIF_QUEUES__
import { app } from "./app.js";
__IF_QUEUES__
import { log } from "./lib/logger.js";
import type { Bindings } from "./types.js";
__ENDIF_QUEUES__

__IF_DURABLE__
export { Counter };
__ENDIF_DURABLE__
export type { AppType } from "./app.js";

export default {
  fetch: app.fetch,
__IF_QUEUES__
  async queue(batch: MessageBatch<Job>, _env: Bindings): Promise<void> {
    for (const message of batch.messages) {
      log("info", "queue job received", { type: message.body.type });
    }
  },
__ENDIF_QUEUES__
};
