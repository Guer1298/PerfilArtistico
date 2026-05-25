import { RequestStatus } from "@prisma/client";
import { z } from "zod";

const basePublicRequestSchema = z.object({
  artistProfileId: z.string().min(1),
  name: z.string().min(2).max(140),
  email: z.string().email(),
  phone: z.string().max(40).optional().nullable(),
  message: z.string().min(5).max(3000)
});

export const createContactRequestSchema = basePublicRequestSchema.extend({
  subject: z.string().max(160).optional().nullable()
});

export const createBookingRequestSchema = basePublicRequestSchema.extend({
  eventType: z.string().max(120).optional().nullable(),
  eventDate: z.coerce.date().optional().nullable(),
  location: z.string().max(160).optional().nullable(),
  budget: z.coerce.number().positive().optional().nullable(),
  currency: z.string().min(3).max(3).default("COP")
});

export const createCollaborationRequestSchema = basePublicRequestSchema.extend({
  collaborationType: z.string().max(120).optional().nullable(),
  proposal: z.string().min(5).max(3000)
});

export const listRequestsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
  type: z.enum(["contact", "booking", "collaboration", "all"]).default("all"),
  status: z.nativeEnum(RequestStatus).optional()
});

export const requestArtistParamsSchema = z.object({
  artistId: z.string().min(1)
});

export const updateRequestStatusParamsSchema = z.object({
  id: z.string().min(1)
});

export const updateRequestStatusSchema = z.object({
  type: z.enum(["contact", "booking", "collaboration"]),
  status: z.nativeEnum(RequestStatus)
});

export type CreateContactRequestInput = z.infer<typeof createContactRequestSchema>;
export type CreateBookingRequestInput = z.infer<typeof createBookingRequestSchema>;
export type CreateCollaborationRequestInput = z.infer<typeof createCollaborationRequestSchema>;
export type ListRequestsQuery = z.infer<typeof listRequestsQuerySchema>;
