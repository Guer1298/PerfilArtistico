import { z } from "zod";

export const adminSettingsSchema = z.object({
  platformName: z.string().default("PerfilArtistico")
});
