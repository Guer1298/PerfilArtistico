import { z } from "zod";

export const educationArtistParamsSchema = z.object({ artistId: z.string().min(1) });
export const educationParamsSchema = z.object({ id: z.string().min(1) });

export const createEducationSchema = z.object({
  title: z.string().min(2).max(180),
  institution: z.string().max(160).optional().nullable(),
  field: z.string().max(160).optional().nullable(),
  startYear: z.number().int().min(1900).max(2100).optional().nullable(),
  endYear: z.number().int().min(1900).max(2100).optional().nullable(),
  description: z.string().max(1200).optional().nullable(),
  order: z.number().int().default(0)
});

export const updateEducationSchema = createEducationSchema.partial();

export type EducationInput = z.infer<typeof createEducationSchema>;
export type EducationUpdateInput = z.infer<typeof updateEducationSchema>;
