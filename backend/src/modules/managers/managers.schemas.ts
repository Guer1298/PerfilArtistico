import { z } from "zod";

export const assignManagerSchema = z.object({
  managerId: z.string().min(1),
  artistProfileId: z.string().min(1)
});

export const managerArtistParamsSchema = z.object({
  id: z.string().min(1)
});
