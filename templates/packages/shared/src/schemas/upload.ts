import { z } from "zod";

export const ALLOWED_UPLOAD_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "text/plain",
] as const;
export const MAX_UPLOAD_BYTES = 1_000_000;

export const uploadKeyQuerySchema = z.object({
  key: z
    .string()
    .regex(/^[a-zA-Z0-9/_.-]{1,200}$/, "Invalid upload key")
    .refine((value) => !value.includes("..") && !value.startsWith("/"), "Invalid upload key"),
});

export const uploadResponseSchema = z.object({
  key: z.string(),
  size: z.number().int().nonnegative(),
  contentType: z.enum(ALLOWED_UPLOAD_TYPES),
});

export type AllowedUploadType = (typeof ALLOWED_UPLOAD_TYPES)[number];
export type UploadResponse = z.infer<typeof uploadResponseSchema>;
