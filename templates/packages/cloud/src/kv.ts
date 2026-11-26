import type { KVNamespace } from "@cloudflare/workers-types";

export async function getJson<T>(kv: KVNamespace, key: string): Promise<T | null> {
  return kv.get<T>(key, "json");
}

export async function setJson<T>(
  kv: KVNamespace,
  key: string,
  value: T,
  expirationTtl = 300,
): Promise<void> {
  await kv.put(key, JSON.stringify(value), { expirationTtl });
}
