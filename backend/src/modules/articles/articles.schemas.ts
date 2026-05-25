import { PublicationStatus } from "@prisma/client";
import { z } from "zod";

export const articleIdParamsSchema = z.object({ id: z.string().min(1) });
export const articleSlugParamsSchema = z.object({ slug: z.string().min(1) });

export const listArticlesQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
  search: z.string().optional(),
  status: z.nativeEnum(PublicationStatus).optional()
});

export const createArticleSchema = z.object({
  title: z.string().min(2).max(180),
  excerpt: z.string().max(320).optional().nullable(),
  content: z.string().min(10),
  coverImageUrl: z.string().url().optional().nullable(),
  tags: z.array(z.string()).default([]),
  status: z.nativeEnum(PublicationStatus).default(PublicationStatus.DRAFT),
  isFeatured: z.boolean().default(false),
  seoTitle: z.string().max(160).optional().nullable(),
  seoDescription: z.string().max(220).optional().nullable()
});

export const updateArticleSchema = createArticleSchema.partial();
export type ListArticlesQuery = z.infer<typeof listArticlesQuerySchema>;
export type CreateArticleInput = z.infer<typeof createArticleSchema>;
export type UpdateArticleInput = z.infer<typeof updateArticleSchema>;
