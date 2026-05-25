import { CampaignStatus, CampaignType } from "@prisma/client";
import { z } from "zod";

export const campaignIdParamsSchema = z.object({ id: z.string().min(1) });
export const campaignSlugParamsSchema = z.object({ slug: z.string().min(1) });

export const listCampaignsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
  search: z.string().optional(),
  status: z.nativeEnum(CampaignStatus).optional(),
  type: z.nativeEnum(CampaignType).optional(),
  artistProfileId: z.string().optional(),
  featured: z.coerce.boolean().optional()
});

export const createCampaignSchema = z.object({
  artistProfileId: z.string().optional().nullable(),
  title: z.string().min(2).max(180),
  description: z.string().min(5).max(6000),
  type: z.nativeEnum(CampaignType),
  status: z.nativeEnum(CampaignStatus).default(CampaignStatus.DRAFT),
  startsAt: z.coerce.date().optional().nullable(),
  endsAt: z.coerce.date().optional().nullable(),
  goal: z.string().max(300).optional().nullable(),
  coverImageUrl: z.string().url().optional().nullable(),
  ctaUrl: z.string().url().optional().nullable(),
  isFeatured: z.boolean().default(false),
  seoTitle: z.string().max(160).optional().nullable(),
  seoDescription: z.string().max(220).optional().nullable()
});

export const updateCampaignSchema = createCampaignSchema.partial();
export const updateCampaignStatusSchema = z.object({ status: z.nativeEnum(CampaignStatus) });

export type ListCampaignsQuery = z.infer<typeof listCampaignsQuerySchema>;
export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
export type UpdateCampaignInput = z.infer<typeof updateCampaignSchema>;
