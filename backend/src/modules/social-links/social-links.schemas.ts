import { z } from "zod";

export const socialLinkArtistParamsSchema = z.object({ artistId: z.string().min(1) });
export const socialLinkParamsSchema = z.object({ id: z.string().min(1) });

export const createSocialLinkSchema = z.object({
  platform: z.string().min(2).max(80),
  label: z.string().max(120).optional().nullable(),
  url: z.string().url(),
  order: z.number().int().default(0),
  isPublic: z.boolean().default(true)
});

export const updateSocialLinkSchema = createSocialLinkSchema.partial();

export type SocialLinkInput = z.infer<typeof createSocialLinkSchema>;
export type SocialLinkUpdateInput = z.infer<typeof updateSocialLinkSchema>;
