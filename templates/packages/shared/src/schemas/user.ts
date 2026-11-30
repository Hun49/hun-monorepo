import { z } from "zod";

export const userProfileSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
});

export const meResponseSchema = z.object({
  user: userProfileSchema,
});

export type UserProfile = z.infer<typeof userProfileSchema>;
export type MeResponse = z.infer<typeof meResponseSchema>;
