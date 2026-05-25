import { z } from "zod";

export const reviewArtistParamsSchema = z.object({ artistId: z.string().min(1) });
export const reviewParamsSchema = z.object({ id: z.string().min(1) });

export const createReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().max(160).optional().nullable(),
  comment: z.string().min(5).max(2000)
});

export const updateReviewSchema = createReviewSchema.partial().extend({
  isPublished: z.boolean().optional()
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
