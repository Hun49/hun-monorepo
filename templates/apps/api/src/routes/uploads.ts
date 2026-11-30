import { zValidator } from "@hono/zod-validator";
import { putObject, readObject } from "@repo/cloud/r2";
import {
  ALLOWED_UPLOAD_TYPES,
  type AllowedUploadType,
  MAX_UPLOAD_BYTES,
  uploadKeyQuerySchema,
  uploadResponseSchema,
} from "@repo/shared";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import {
  badRequest,
__IF_AUTH__
  forbidden,
__ENDIF_AUTH__
  notFound,
  payloadTooLarge,
  unsupportedMediaType,
} from "../lib/errors.js";
__IF_AUTH__
import { requireAuth } from "../middleware/auth.js";
__ENDIF_AUTH__
import type { AppEnv } from "../types.js";

const EXTENSION_BY_TYPE: Record<AllowedUploadType, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "text/plain": "txt",
};

function isAllowedType(value: string): value is AllowedUploadType {
  return (ALLOWED_UPLOAD_TYPES as readonly string[]).includes(value);
}

function matchesMagicBytes(bytes: Uint8Array, contentType: AllowedUploadType): boolean {
  if (contentType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (contentType === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (contentType === "image/webp") {
    return (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  if (bytes.includes(0x00)) return false;
  try {
    new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(bytes);
    return true;
  } catch {
    return false;
  }
}

export const uploads = new Hono<AppEnv>()
__IF_AUTH__
  .use("*", requireAuth)
__ENDIF_AUTH__
  .post(
    "/",
    bodyLimit({
      maxSize: MAX_UPLOAD_BYTES + 16_384,
      onError: () => {
        throw payloadTooLarge("File exceeds 1 MB upload limit");
      },
    }),
    async (c) => {
      const form = await c.req.parseBody();
      const file = form["file"];
      if (!(file instanceof File)) {
        throw badRequest("Multipart field 'file' is required");
      }
      if (file.size === 0) {
        throw badRequest("Uploaded file cannot be empty");
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        throw payloadTooLarge("File exceeds 1 MB upload limit");
      }
      if (!isAllowedType(file.type)) {
        throw unsupportedMediaType("Unsupported file type");
      }

      const bytes = new Uint8Array(await file.arrayBuffer());
      if (!matchesMagicBytes(bytes, file.type)) {
        throw unsupportedMediaType("File content does not match declared media type");
      }

__IF_AUTH__
      const ownerPrefix = c.get("session").user.id;
__ENDIF_AUTH__
__IF_NOT_AUTH__
      const ownerPrefix = "anonymous";
__ENDIF_NOT_AUTH__
      const month = new Date().toISOString().slice(0, 7);
      const key = `${ownerPrefix}/${month}/${crypto.randomUUID()}.${EXTENSION_BY_TYPE[file.type]}`;

      await putObject(c.env.BUCKET, key, bytes, file.type);
      return c.json(
        uploadResponseSchema.parse({ key, size: file.size, contentType: file.type }),
        201,
      );
    },
  )
  .get("/", zValidator("query", uploadKeyQuerySchema), async (c) => {
    const { key } = c.req.valid("query");
__IF_AUTH__
    const ownerPrefix = c.get("session").user.id;
    if (!key.startsWith(`${ownerPrefix}/`)) {
      throw forbidden("Access denied");
    }
__ENDIF_AUTH__
    const object = await readObject(c.env.BUCKET, key);
    if (object === null) {
      throw notFound("Upload not found");
    }
    return c.body(object.body, 200, {
      "Content-Type": object.contentType,
      "Content-Disposition": "attachment",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
      ETag: object.etag,
    });
  });
