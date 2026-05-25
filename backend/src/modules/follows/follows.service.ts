import { prisma } from "../../prisma/client";
import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import { followsRepository } from "./follows.repository";

export const followsService = {
  async follow(artistProfileId: string, user: AuthUser) {
    if (user.role !== "FOLLOWER") throw new AppError("Solo seguidores pueden seguir artistas", 403);
    const existing = await followsRepository.find(user.id, artistProfileId);
    const follow = await followsRepository.follow(user.id, artistProfileId);
    if (!existing || existing.deletedAt) {
      await prisma.artistProfile.update({ where: { id: artistProfileId }, data: { followerCount: { increment: 1 } } });
    }
    await prisma.interactionEvent.create({ data: { userId: user.id, artistProfileId, type: "FOLLOW", targetType: "ArtistProfile", targetId: artistProfileId } });
    return follow;
  },
  async unfollow(artistProfileId: string, user: AuthUser) {
    const existing = await followsRepository.find(user.id, artistProfileId);
    if (!existing || existing.deletedAt) throw new AppError("No estas siguiendo este artista", 404);
    const follow = await followsRepository.unfollow(user.id, artistProfileId);
    await prisma.artistProfile.update({ where: { id: artistProfileId }, data: { followerCount: { decrement: 1 } } });
    await prisma.interactionEvent.create({ data: { userId: user.id, artistProfileId, type: "UNFOLLOW", targetType: "ArtistProfile", targetId: artistProfileId } });
    return follow;
  },
  listMe(user: AuthUser) {
    return followsRepository.listMe(user.id);
  }
};
