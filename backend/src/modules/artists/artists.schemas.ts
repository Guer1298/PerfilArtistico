import { ArtistType, ProfileStatus } from "@prisma/client";
import { z } from "zod";

export const artistIdParamsSchema = z.object({
  id: z.string().min(1)
});

export const artistSlugParamsSchema = z.object({
  slug: z.string().min(1)
});

export const listArtistsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
  search: z.string().optional(),
  discipline: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  artistType: z.nativeEnum(ArtistType).optional(),
  status: z.nativeEnum(ProfileStatus).optional(),
  verified: z.coerce.boolean().optional(),
  featured: z.coerce.boolean().optional(),
  availability: z.string().optional(),
  sort: z.enum(["recent", "popular", "views", "followers", "featured"]).optional()
});

const editableArtistProfileFields = {
  categoryId: z.string().optional().nullable(),
  stageName: z.string().min(2).max(140),
  legalName: z.string().max(140).optional().nullable(),
  artistType: z.nativeEnum(ArtistType).default(ArtistType.OTHER),
  biography: z.string().max(5000).optional().nullable(),
  shortBio: z.string().max(320).optional().nullable(),
  city: z.string().min(2).max(80),
  country: z.string().min(2).max(80).default("Colombia"),
  availability: z.string().max(160).optional().nullable(),
  website: z.string().url().optional().nullable(),
  profileImageUrl: z.string().url().optional().nullable(),
  coverImageUrl: z.string().url().optional().nullable(),
  seoTitle: z.string().max(160).optional().nullable(),
  seoDescription: z.string().max(220).optional().nullable(),
  disciplineIds: z.array(z.string()).default([])
} satisfies z.ZodRawShape;

export const createArtistSchema = z.object({
  ownerId: z.string().optional(),
  status: z.nativeEnum(ProfileStatus).optional(),
  ...editableArtistProfileFields
});

export const updateArtistSchema = z.object(editableArtistProfileFields)
  .partial()
  .extend({
    disciplineIds: z.array(z.string()).optional()
  })
  .strict();

export const updateArtistStatusSchema = z.object({
  status: z.nativeEnum(ProfileStatus)
});

export const booleanFlagSchema = z.object({
  value: z.boolean()
});

export type ListArtistsQuery = z.infer<typeof listArtistsQuerySchema>;
export type CreateArtistInput = z.infer<typeof createArtistSchema>;
export type UpdateArtistInput = z.infer<typeof updateArtistSchema>;
