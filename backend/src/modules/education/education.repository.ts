import { prisma } from "../../prisma/client";
import type { EducationInput, EducationUpdateInput } from "./education.schemas";

export const educationRepository = {
  listByArtist: (artistProfileId: string) =>
    prisma.education.findMany({
      where: { artistProfileId, deletedAt: null },
      orderBy: [{ order: "asc" }, { startYear: "desc" }]
    }),
  findById: (id: string) => prisma.education.findFirst({ where: { id, deletedAt: null } }),
  create: (artistProfileId: string, input: EducationInput) =>
    prisma.education.create({ data: { ...input, artistProfileId } }),
  update: (id: string, input: EducationUpdateInput) =>
    prisma.education.update({ where: { id }, data: input }),
  softDelete: (id: string) =>
    prisma.education.update({ where: { id }, data: { deletedAt: new Date() } })
};
