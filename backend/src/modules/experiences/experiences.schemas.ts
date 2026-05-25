import { z } from "zod";

export const experienceArtistParamsSchema = z.object({
  artistId: z.string().min(1)
});

export const experienceParamsSchema = z.object({
  id: z.string().min(1)
});

export const createExperienceSchema = z.object({
  title: z.string().min(2).max(180),
  organization: z.string().max(160).optional().nullable(),
  role: z.string().max(120).optional().nullable(),
  location: z.string().max(160).optional().nullable(),
  startDate: z.coerce.date().optional().nullable(),
  endDate: z.coerce.date().optional().nullable(),
  isCurrent: z.boolean().default(false),
  description: z.string().max(1500).optional().nullable(),
  order: z.number().int().default(0)
});

export const updateExperienceSchema = createExperienceSchema.partial();

export type ExperienceInput = z.infer<typeof createExperienceSchema>;
export type ExperienceUpdateInput = z.infer<typeof updateExperienceSchema>;
