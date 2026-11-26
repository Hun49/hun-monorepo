import { DurableObject } from "cloudflare:workers";

/** SQLite-backed counter. Free-plan compatible (do not switch to KV storage backend). */
export class Counter extends DurableObject {
  async increment(amount = 1): Promise<number> {
    const current = (await this.ctx.storage.get<number>("count")) ?? 0;
    const next = current + amount;
    await this.ctx.storage.put("count", next);
    return next;
  }

  async value(): Promise<number> {
    return (await this.ctx.storage.get<number>("count")) ?? 0;
  }
}
