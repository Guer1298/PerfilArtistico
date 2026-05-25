import type { ArtistProfile, ArtisticDiscipline } from "@prisma/client";

export type ArtistWithRelations = ArtistProfile & {
  disciplines: Array<{
    discipline: ArtisticDiscipline;
  }>;
};
