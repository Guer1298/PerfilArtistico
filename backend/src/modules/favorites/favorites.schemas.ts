import { z } from "zod";

export const favoriteArtistParamsSchema = z.object({
  artistId: z.string().min(1)
});
