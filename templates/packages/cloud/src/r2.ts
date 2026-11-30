import type { R2Bucket } from "@cloudflare/workers-types";

export interface StoredObject {
  body: ArrayBuffer;
  contentType: string;
  etag: string;
}

export async function putObject(
  bucket: R2Bucket,
  key: string,
  body: ArrayBuffer | Uint8Array,
  contentType: string,
): Promise<void> {
  await bucket.put(key, body, { httpMetadata: { contentType } });
}

export async function readObject(bucket: R2Bucket, key: string): Promise<StoredObject | null> {
  const object = await bucket.get(key);
  if (object === null) return null;
  return {
    body: await object.arrayBuffer(),
    contentType: object.httpMetadata?.contentType ?? "application/octet-stream",
    etag: object.httpEtag,
  };
}
