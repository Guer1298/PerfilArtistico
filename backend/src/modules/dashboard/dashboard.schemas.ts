import { z } from "zod";

export const dashboardRangeQuerySchema = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional()
});
