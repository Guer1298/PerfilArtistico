import { prisma } from "../../prisma/client";
import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import { favoritesRepository } from "./favorites.repository";

export const favoritesService = {
  async favorite(artistProfileId: string, user: AuthUser) {
    if (user.role !== "FOLLOWER") throw new AppError("Solo seguidores pueden guardar favoritos", 403);
    const existing = await favoritesRepository.find(user.id, artistProfileId);
    const favorite = await favoritesRepository.favorite(user.id, artistProfileId);
    if (!existing || existing.deletedAt) {
      await prisma.artistProfile.update({ where: { id: artistProfileId }, data: { favoriteCount: { increment: 1 } } });
    }
    await prisma.interactionEvent.create({ data: { userId: user.id, artistProfileId, type: "FAVORITE", targetType: "ArtistProfile", targetId: artistProfileId } });
    return favorite;
  },
  async unfavorite(artistProfileId: string, user: AuthUser) {
    const existing = await favoritesRepository.find(user.id, artistProfileId);
    if (!existing || existing.deletedAt) throw new AppError("Este artista no esta guardado", 404);
    const favorite = await favoritesRepository.unfavorite(user.id, artistProfileId);
    await prisma.artistProfile.update({ where: { id: artistProfileId }, data: { favoriteCount: { decrement: 1 } } });
    return favorite;
  },
  listMe(user: AuthUser) {
    return favoritesRepository.listMe(user.id);
  }
};
