import type { MessageBatch } from "@cloudflare/workers-types";
import { Counter } from "@repo/cloud/durable";
import type { Job } from "@repo/cloud/queue";
import { app } from "./app.js";
import { log } from "./lib/logger.js";
import type { Bindings } from "./types.js";

export { Counter };
export type { AppType } from "./app.js";

export default {
  fetch: app.fetch,
  async queue(batch: MessageBatch<Job>, _env: Bindings): Promise<void> {
    for (const message of batch.messages) {
      log("info", "queue job received", { type: message.body.type });
    }
  },
};
