import { prisma } from "../../prisma/client";
import type { CreateReviewInput, UpdateReviewInput } from "./reviews.schemas";

export const reviewsRepository = {
  listByArtist(artistProfileId: string) {
    return prisma.review.findMany({
      where: { artistProfileId, deletedAt: null, isPublished: true },
      include: { reviewer: { select: { id: true, displayName: true, avatarUrl: true } } },
      orderBy: { createdAt: "desc" }
    });
  },
  findById(id: string) {
    return prisma.review.findFirst({ where: { id, deletedAt: null } });
  },
  create(artistProfileId: string, reviewerId: string, input: CreateReviewInput) {
    return prisma.review.create({ data: { ...input, artistProfileId, reviewerId } });
  },
  update(id: string, input: UpdateReviewInput) {
    return prisma.review.update({ where: { id }, data: input });
  },
  softDelete(id: string) {
    return prisma.review.update({ where: { id }, data: { deletedAt: new Date(), isPublished: false } });
  }
};
