import { prisma } from "../../prisma/client";

export const favoritesRepository = {
  find(userId: string, artistProfileId: string) {
    return prisma.favorite.findUnique({ where: { userId_artistProfileId: { userId, artistProfileId } } });
  },
  favorite(userId: string, artistProfileId: string) {
    return prisma.favorite.upsert({
      where: { userId_artistProfileId: { userId, artistProfileId } },
      update: { deletedAt: null },
      create: { userId, artistProfileId }
    });
  },
  unfavorite(userId: string, artistProfileId: string) {
    return prisma.favorite.update({ where: { userId_artistProfileId: { userId, artistProfileId } }, data: { deletedAt: new Date() } });
  },
  listMe(userId: string) {
    return prisma.favorite.findMany({
      where: { userId, deletedAt: null },
      include: { artistProfile: { include: { disciplines: { include: { discipline: true } } } } },
      orderBy: { createdAt: "desc" }
    });
  }
};
