import { z } from "zod";

export const achievementArtistParamsSchema = z.object({ artistId: z.string().min(1) });
export const achievementParamsSchema = z.object({ id: z.string().min(1) });

export const createAchievementSchema = z.object({
  title: z.string().min(2).max(180),
  issuer: z.string().max(160).optional().nullable(),
  achievedAt: z.coerce.date().optional().nullable(),
  description: z.string().max(1200).optional().nullable(),
  url: z.string().url().optional().nullable(),
  order: z.number().int().default(0)
});

export const updateAchievementSchema = createAchievementSchema.partial();

export type AchievementInput = z.infer<typeof createAchievementSchema>;
export type AchievementUpdateInput = z.infer<typeof updateAchievementSchema>;
