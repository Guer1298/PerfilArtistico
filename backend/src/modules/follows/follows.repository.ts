import { prisma } from "../../prisma/client";

export const followsRepository = {
  find(userId: string, artistProfileId: string) {
    return prisma.follow.findUnique({
      where: { followerId_artistProfileId: { followerId: userId, artistProfileId } }
    });
  },
  follow(userId: string, artistProfileId: string) {
    return prisma.follow.upsert({
      where: { followerId_artistProfileId: { followerId: userId, artistProfileId } },
      update: { deletedAt: null },
      create: { followerId: userId, artistProfileId }
    });
  },
  unfollow(userId: string, artistProfileId: string) {
    return prisma.follow.update({
      where: { followerId_artistProfileId: { followerId: userId, artistProfileId } },
      data: { deletedAt: new Date() }
    });
  },
  listMe(userId: string) {
    return prisma.follow.findMany({
      where: { followerId: userId, deletedAt: null },
      include: { artistProfile: { include: { disciplines: { include: { discipline: true } } } } },
      orderBy: { createdAt: "desc" }
    });
  }
};
