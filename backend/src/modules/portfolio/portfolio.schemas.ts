import { MediaType, PublicationStatus } from "@prisma/client";
import { z } from "zod";

export const portfolioArtistParamsSchema = z.object({
  artistId: z.string().min(1)
});

export const portfolioItemParamsSchema = z.object({
  id: z.string().min(1)
});

export const createPortfolioItemSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().max(1200).optional().nullable(),
  mediaType: z.nativeEnum(MediaType),
  mediaUrl: z.string().url(),
  thumbnailUrl: z.string().url().optional().nullable(),
  externalUrl: z.string().url().optional().nullable(),
  year: z.number().int().min(1900).max(2100).optional().nullable(),
  role: z.string().max(120).optional().nullable(),
  credits: z.string().max(500).optional().nullable(),
  location: z.string().max(160).optional().nullable(),
  isFeatured: z.boolean().optional(),
  order: z.number().int().optional(),
  tags: z.array(z.string().min(1).max(40)).default([]),
  status: z.nativeEnum(PublicationStatus).optional()
});

export const updatePortfolioItemSchema = createPortfolioItemSchema.partial();

export const featurePortfolioItemSchema = z.object({
  value: z.boolean()
});

export const reorderPortfolioSchema = z.object({
  items: z.array(
    z.object({
      id: z.string().min(1),
      order: z.number().int().min(0)
    })
  )
});

export type CreatePortfolioItemInput = z.infer<typeof createPortfolioItemSchema>;
export type UpdatePortfolioItemInput = z.infer<typeof updatePortfolioItemSchema>;
