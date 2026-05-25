import { prisma } from "../../prisma/client";
import type { ExperienceInput, ExperienceUpdateInput } from "./experiences.schemas";

export const experiencesRepository = {
  listByArtist(artistProfileId: string) {
    return prisma.experience.findMany({
      where: { artistProfileId, deletedAt: null },
      orderBy: [{ order: "asc" }, { startDate: "desc" }]
    });
  },
  findById(id: string) {
    return prisma.experience.findFirst({ where: { id, deletedAt: null } });
  },
  create(artistProfileId: string, input: ExperienceInput) {
    return prisma.experience.create({ data: { ...input, artistProfileId } });
  },
  update(id: string, input: ExperienceUpdateInput) {
    return prisma.experience.update({ where: { id }, data: input });
  },
  softDelete(id: string) {
    return prisma.experience.update({ where: { id }, data: { deletedAt: new Date() } });
  }
};
