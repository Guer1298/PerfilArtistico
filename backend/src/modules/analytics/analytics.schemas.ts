import { InteractionType } from "@prisma/client";
import { z } from "zod";

export const createInteractionEventSchema = z.object({
  type: z.nativeEnum(InteractionType),
  artistProfileId: z.string().optional().nullable(),
  targetType: z.string().max(80).optional().nullable(),
  targetId: z.string().optional().nullable(),
  metadata: z.record(z.unknown()).optional()
});

export type CreateInteractionEventInput = z.infer<typeof createInteractionEventSchema>;
