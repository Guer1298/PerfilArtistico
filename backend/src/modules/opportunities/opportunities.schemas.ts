import { ApplicationStatus, LocationMode, OpportunityStatus, OpportunityType } from "@prisma/client";
import { z } from "zod";

export const opportunityIdParamsSchema = z.object({ id: z.string().min(1) });
export const opportunitySlugParamsSchema = z.object({ slug: z.string().min(1) });
export const applicationIdParamsSchema = z.object({ id: z.string().min(1) });

export const listOpportunitiesQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
  search: z.string().optional(),
  type: z.nativeEnum(OpportunityType).optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  modality: z.nativeEnum(LocationMode).optional(),
  status: z.nativeEnum(OpportunityStatus).optional(),
  featured: z.coerce.boolean().optional()
});

export const createOpportunitySchema = z.object({
  title: z.string().min(2).max(180),
  description: z.string().min(10).max(8000),
  type: z.nativeEnum(OpportunityType),
  status: z.nativeEnum(OpportunityStatus).default(OpportunityStatus.DRAFT),
  city: z.string().max(100).optional().nullable(),
  country: z.string().max(100).default("Colombia"),
  modality: z.nativeEnum(LocationMode).default(LocationMode.TO_BE_DEFINED),
  deadline: z.coerce.date().optional().nullable(),
  coverImageUrl: z.string().url().optional().nullable(),
  requirements: z.array(z.string().min(2).max(200)).default([]),
  isFeatured: z.boolean().default(false),
  seoTitle: z.string().max(160).optional().nullable(),
  seoDescription: z.string().max(220).optional().nullable()
});

export const updateOpportunitySchema = createOpportunitySchema.partial();
export const updateOpportunityStatusSchema = z.object({ status: z.nativeEnum(OpportunityStatus) });

export const applyOpportunitySchema = z.object({
  artistProfileId: z.string().min(1).optional(),
  coverLetter: z.string().max(3000).optional().nullable(),
  attachments: z.array(z.string().url()).default([])
});

export const updateApplicationStatusSchema = z.object({
  status: z.nativeEnum(ApplicationStatus)
});

export type ListOpportunitiesQuery = z.infer<typeof listOpportunitiesQuerySchema>;
export type CreateOpportunityInput = z.infer<typeof createOpportunitySchema>;
export type UpdateOpportunityInput = z.infer<typeof updateOpportunitySchema>;
export type ApplyOpportunityInput = z.infer<typeof applyOpportunitySchema>;
