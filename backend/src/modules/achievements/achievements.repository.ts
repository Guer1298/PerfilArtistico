import { prisma } from "../../prisma/client";
import type { AchievementInput, AchievementUpdateInput } from "./achievements.schemas";

export const achievementsRepository = {
  listByArtist: (artistProfileId: string) =>
    prisma.achievement.findMany({
      where: { artistProfileId, deletedAt: null },
      orderBy: [{ order: "asc" }, { achievedAt: "desc" }]
    }),
  findById: (id: string) => prisma.achievement.findFirst({ where: { id, deletedAt: null } }),
  create: (artistProfileId: string, input: AchievementInput) =>
    prisma.achievement.create({ data: { ...input, artistProfileId } }),
  update: (id: string, input: AchievementUpdateInput) =>
    prisma.achievement.update({ where: { id }, data: input }),
  softDelete: (id: string) =>
    prisma.achievement.update({ where: { id }, data: { deletedAt: new Date() } })
};
