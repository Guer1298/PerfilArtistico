import { z } from "zod";

export const followArtistParamsSchema = z.object({
  artistId: z.string().min(1)
});
