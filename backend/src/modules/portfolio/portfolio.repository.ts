import { prisma } from "../../prisma/client";
import { slugify } from "../../utils/slug";
import type { CreatePortfolioItemInput, UpdatePortfolioItemInput } from "./portfolio.schemas";

export const portfolioRepository = {
  listPublic(pagination: { skip: number; take: number }) {
    return prisma.$transaction([
      prisma.portfolioItem.findMany({
        where: { deletedAt: null, status: "PUBLISHED" },
        include: { artistProfile: { select: { id: true, slug: true, stageName: true, city: true, country: true } } },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        skip: pagination.skip,
        take: pagination.take
      }),
      prisma.portfolioItem.count({ where: { deletedAt: null, status: "PUBLISHED" } })
    ]);
  },

  listByArtist(artistProfileId: string, publicOnly = true) {
    return prisma.portfolioItem.findMany({
      where: {
        artistProfileId,
        deletedAt: null,
        status: publicOnly ? "PUBLISHED" : undefined
      },
      orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { createdAt: "desc" }]
    });
  },

  findById(id: string) {
    return prisma.portfolioItem.findFirst({
      where: { id, deletedAt: null }
    });
  },

  create(artistProfileId: string, input: CreatePortfolioItemInput) {
    return prisma.portfolioItem.create({
      data: {
        ...input,
        slug: slugify(input.title),
        artistProfileId
      }
    });
  },

  update(id: string, input: UpdatePortfolioItemInput) {
    return prisma.portfolioItem.update({
      where: { id },
      data: {
        ...input,
        slug: input.title ? slugify(input.title) : undefined
      }
    });
  },

  updateFeature(id: string, value: boolean) {
    return prisma.portfolioItem.update({
      where: { id },
      data: { isFeatured: value }
    });
  },

  reorder(items: Array<{ id: string; order: number }>) {
    return prisma.$transaction(
      items.map((item) =>
        prisma.portfolioItem.update({
          where: { id: item.id },
          data: { order: item.order }
        })
      )
    );
  },

  softDelete(id: string) {
    return prisma.portfolioItem.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: "ARCHIVED"
      }
    });
  }
};
