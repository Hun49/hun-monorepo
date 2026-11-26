import type { R2Bucket } from "@cloudflare/workers-types";

export async function putObject(
  bucket: R2Bucket,
  key: string,
  body: Uint8Array,
  contentType: string,
): Promise<void> {
  await bucket.put(key, body, { httpMetadata: { contentType } });
}

export async function readObject(bucket: R2Bucket, key: string): Promise<ArrayBuffer | null> {
  const object = await bucket.get(key);
  return object ? await object.arrayBuffer() : null;
}
