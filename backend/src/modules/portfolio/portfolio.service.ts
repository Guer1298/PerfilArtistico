import { prisma } from "../../prisma/client";
import type { AuthUser } from "../../shared/types";
import { canManageArtistProfile } from "../../middlewares/ownership.middleware";
import { AppError } from "../../utils/AppError";
import type { CreatePortfolioItemInput, UpdatePortfolioItemInput } from "./portfolio.schemas";
import { portfolioRepository } from "./portfolio.repository";

async function assertCanManage(user: AuthUser, artistProfileId: string) {
  const allowed = await canManageArtistProfile(user, artistProfileId);
  if (!allowed) {
    throw new AppError("No puedes gestionar este portafolio", 403);
  }
}

async function getItemOrThrow(id: string) {
  const item = await portfolioRepository.findById(id);
  if (!item) {
    throw new AppError("Item de portafolio no encontrado", 404);
  }
  return item;
}

export const portfolioService = {
  async listPublic(query: { page?: unknown; limit?: unknown }) {
    const { buildPaginationMeta, getPagination } = await import("../../utils/pagination");
    const pagination = getPagination(query);
    const [items, total] = await portfolioRepository.listPublic(pagination);
    return { items, meta: buildPaginationMeta(pagination.page, pagination.limit, total) };
  },

  listByArtist(artistProfileId: string) {
    return portfolioRepository.listByArtist(artistProfileId, true);
  },

  async create(artistProfileId: string, input: CreatePortfolioItemInput, user: AuthUser) {
    await assertCanManage(user, artistProfileId);
    const item = await portfolioRepository.create(artistProfileId, input);
    await prisma.artistProfile.update({
      where: { id: artistProfileId },
      data: { portfolioCount: { increment: 1 } }
    });
    return item;
  },

  async update(id: string, input: UpdatePortfolioItemInput, user: AuthUser) {
    const item = await getItemOrThrow(id);
    await assertCanManage(user, item.artistProfileId);
    return portfolioRepository.update(id, input);
  },

  async updateFeature(id: string, value: boolean, user: AuthUser) {
    const item = await getItemOrThrow(id);
    await assertCanManage(user, item.artistProfileId);
    return portfolioRepository.updateFeature(id, value);
  },

  async reorder(items: Array<{ id: string; order: number }>, user: AuthUser) {
    const records = await prisma.portfolioItem.findMany({
      where: {
        id: { in: items.map((item) => item.id) },
        deletedAt: null
      },
      select: {
        id: true,
        artistProfileId: true
      }
    });

    if (records.length !== items.length) {
      throw new AppError("Algunos items de portafolio no existen", 404);
    }

    const artistIds = [...new Set(records.map((record) => record.artistProfileId))];
    for (const artistId of artistIds) {
      await assertCanManage(user, artistId);
    }

    return portfolioRepository.reorder(items);
  },

  async remove(id: string, user: AuthUser) {
    const item = await getItemOrThrow(id);
    await assertCanManage(user, item.artistProfileId);
    return portfolioRepository.softDelete(id);
  }
};
