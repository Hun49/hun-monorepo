import { z } from "zod";

export const itemSchema = z.object({
  id: z.string(),
  title: z.string(),
  note: z.string(),
  createdAt: z.number(),
});

export const createItemSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(120, "Title must be 120 characters or less"),
  note: z.string().trim().max(1000, "Note must be 1000 characters or less").default(""),
});

export const itemParamsSchema = z.object({
  id: z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/, "Invalid item id"),
});

export const listItemsResponseSchema = z.object({
  data: z.array(itemSchema),
});

export type Item = z.infer<typeof itemSchema>;
export type CreateItemInput = z.infer<typeof createItemSchema>;
export type ListItemsResponse = z.infer<typeof listItemsResponseSchema>;
