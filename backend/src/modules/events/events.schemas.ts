import { EventStatus, EventType } from "@prisma/client";
import { z } from "zod";

export const eventIdParamsSchema = z.object({ id: z.string().min(1) });
export const eventSlugParamsSchema = z.object({ slug: z.string().min(1) });

export const listEventsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
  search: z.string().optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  status: z.nativeEnum(EventStatus).optional(),
  artistProfileId: z.string().optional(),
  featured: z.coerce.boolean().optional()
});

export const createEventSchema = z.object({
  artistProfileId: z.string().optional().nullable(),
  title: z.string().min(2).max(180),
  description: z.string().min(5).max(6000),
  type: z.nativeEnum(EventType).default(EventType.ARTIST_EVENT),
  status: z.nativeEnum(EventStatus).default(EventStatus.DRAFT),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date().optional().nullable(),
  venueName: z.string().max(160).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  country: z.string().max(100).default("Colombia"),
  address: z.string().max(220).optional().nullable(),
  isOnline: z.boolean().default(false),
  ticketUrl: z.string().url().optional().nullable(),
  coverImageUrl: z.string().url().optional().nullable(),
  isFeatured: z.boolean().default(false),
  seoTitle: z.string().max(160).optional().nullable(),
  seoDescription: z.string().max(220).optional().nullable()
});

export const updateEventSchema = createEventSchema.partial();
export const updateEventStatusSchema = z.object({ status: z.nativeEnum(EventStatus) });

export type ListEventsQuery = z.infer<typeof listEventsQuerySchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
