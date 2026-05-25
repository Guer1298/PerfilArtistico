import { z } from "zod";

export const catalogQuerySchema = z.object({
  q: z.string().optional(),
  limit: z.coerce.number().int().positive().max(50).default(12)
});
