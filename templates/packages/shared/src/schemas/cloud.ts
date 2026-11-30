import { z } from "zod";

export const cacheKeyParamSchema = z.object({
  key: z.string().regex(/^[a-zA-Z0-9:_-]{1,128}$/, "Invalid cache key"),
});

export const cacheValueSchema = z.object({
  value: z.record(z.string(), z.unknown()),
  ttl: z.number().int().min(1).max(86_400).default(300),
});

export const queueJobSchema = z.object({
  type: z.enum(["ping", "email"]),
  payload: z.record(z.string(), z.string()),
});

export const counterIdParamSchema = z.object({
  id: z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/, "Invalid counter id"),
});
