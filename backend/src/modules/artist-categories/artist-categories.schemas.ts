import { z } from "zod";

export const upsertArtistCategorySchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).optional(),
  description: z.string().optional().nullable(),
  icon: z.string().optional().nullable(),
  color: z.string().optional().nullable(),
  isActive: z.boolean().optional()
});

export const categoryParamsSchema = z.object({
  id: z.string().min(1)
});
