import type { Queue } from "@cloudflare/workers-types";

export interface Job {
  type: "ping" | "email";
  payload: Record<string, string>;
}

export async function enqueue(queue: Queue<Job>, job: Job): Promise<void> {
  await queue.send(job);
}
