# @repo/cloud

Helpers for the Cloudflare storage and async bindings: **R2, KV, Queues and Durable Objects**.

| Module | Binding | What it does |
|---|---|---|
| `src/r2.ts` | `BUCKET` | validated object put/get |
| `src/kv.ts` | `KV` | cached JSON with TTL |
| `src/queue.ts` | `QUEUE` | enqueue typed jobs |
| `src/durable.ts` | `COUNTER` | SQLite-backed Durable Object |

## Usage

```ts
import { putObject, getJson, enqueue } from "@repo/cloud";
```

Bindings are declared in `apps/api/wrangler.toml`; the Worker entry re-exports the Durable Object class and handles queue messages.

These APIs change often — read the relevant Cloudflare page (https://developers.cloudflare.com/r2/, /kv/, /queues/, /durable-objects/) before editing and cite it. Durable Objects must use the SQLite backend to stay on the free plan.
