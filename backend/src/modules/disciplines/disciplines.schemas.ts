import { DisciplineType } from "@prisma/client";
import { z } from "zod";

export const upsertDisciplineSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).optional(),
  type: z.nativeEnum(DisciplineType).default(DisciplineType.OTHER),
  description: z.string().optional().nullable(),
  isActive: z.boolean().optional()
});

export const disciplineParamsSchema = z.object({
  id: z.string().min(1)
});
