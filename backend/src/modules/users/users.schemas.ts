import { UserRole, UserStatus } from "@prisma/client";
import { z } from "zod";

export const userIdParamsSchema = z.object({
  id: z.string().min(1)
});

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
  search: z.string().optional(),
  role: z.nativeEnum(UserRole).optional(),
  status: z.nativeEnum(UserStatus).optional()
});

export const updateUserSchema = z.object({
  firstName: z.string().min(2).max(80).optional(),
  lastName: z.string().min(2).max(80).optional(),
  displayName: z.string().min(2).max(120).optional(),
  phone: z.string().max(40).optional().nullable(),
  city: z.string().max(80).optional().nullable(),
  country: z.string().max(80).optional().nullable(),
  avatarUrl: z.string().url().optional().nullable(),
  role: z.nativeEnum(UserRole).optional()
});

export const updateUserStatusSchema = z.object({
  status: z.nativeEnum(UserStatus)
});

export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
