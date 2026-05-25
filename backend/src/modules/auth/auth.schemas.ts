import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().min(2).max(80),
  lastName: z.string().min(2).max(80),
  displayName: z.string().min(2).max(120).optional(),
  role: z.enum(["FOLLOWER", "ARTIST"]).default("FOLLOWER"),
  city: z.string().max(80).optional(),
  country: z.string().max(80).optional()
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8)
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
