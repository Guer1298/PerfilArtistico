import { reviewsRepository } from "./reviews.repository";
import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import type { CreateReviewInput, UpdateReviewInput } from "./reviews.schemas";
import { prisma } from "../../prisma/client";

export const reviewsService = {
  listByArtist: (artistProfileId: string) => reviewsRepository.listByArtist(artistProfileId),
  async create(artistProfileId: string, input: CreateReviewInput, user: AuthUser) {
    if (user.artistProfileId === artistProfileId) throw new AppError("Un artista no puede reseñarse a si mismo", 400);
    const review = await reviewsRepository.create(artistProfileId, user.id, input);
    await prisma.interactionEvent.create({ data: { userId: user.id, artistProfileId, type: "REVIEW_CREATED", targetType: "Review", targetId: review.id } });
    return review;
  },
  async update(id: string, input: UpdateReviewInput, user: AuthUser) {
    const review = await reviewsRepository.findById(id);
    if (!review) throw new AppError("Resena no encontrada", 404);
    if (review.reviewerId !== user.id && user.role !== "PLATFORM_ADMIN") throw new AppError("No puedes editar esta resena", 403);
    return reviewsRepository.update(id, input);
  },
  async remove(id: string, user: AuthUser) {
    const review = await reviewsRepository.findById(id);
    if (!review) throw new AppError("Resena no encontrada", 404);
    if (review.reviewerId !== user.id && user.role !== "PLATFORM_ADMIN") throw new AppError("No puedes eliminar esta resena", 403);
    return reviewsRepository.softDelete(id);
  }
};
