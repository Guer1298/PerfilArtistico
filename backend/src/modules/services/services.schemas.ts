import { LocationMode, ServiceType } from "@prisma/client";
import { z } from "zod";

export const serviceArtistParamsSchema = z.object({
  artistId: z.string().min(1)
});

export const serviceParamsSchema = z.object({
  id: z.string().min(1)
});

export const createServiceSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().max(1200).optional().nullable(),
  serviceType: z.nativeEnum(ServiceType),
  priceFrom: z.coerce.number().positive().optional().nullable(),
  currency: z.string().min(3).max(3).default("COP"),
  duration: z.string().max(100).optional().nullable(),
  locationMode: z.nativeEnum(LocationMode).default(LocationMode.TO_BE_DEFINED),
  isActive: z.boolean().default(true)
});

export const updateServiceSchema = createServiceSchema.partial();

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
