import { z } from "zod";

export const homeQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(24).default(8)
});
