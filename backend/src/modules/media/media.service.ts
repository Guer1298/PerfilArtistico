import { uploadToCloudinary } from "../../lib/cloudinary";
import { canManageArtistProfile } from "../../middlewares/ownership.middleware";
import { prisma } from "../../prisma/client";
import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import { mediaRepository } from "./media.repository";
import type { UploadMediaInput } from "./media.schemas";

async function assertCanAttachMedia(input: UploadMediaInput, user: AuthUser) {
  if (user.role === "PLATFORM_ADMIN") return;

  const artistIds = new Set<string>();
  if (input.artistProfileId) artistIds.add(input.artistProfileId);

  if (input.portfolioItemId) {
    const item = await prisma.portfolioItem.findFirst({
      where: { id: input.portfolioItemId, deletedAt: null },
      select: { artistProfileId: true }
    });
    if (!item) throw new AppError("Item de portafolio no encontrado", 404);
    artistIds.add(item.artistProfileId);
  }

  if (input.eventId) {
    const event = await prisma.event.findFirst({
      where: { id: input.eventId, deletedAt: null },
      select: { artistProfileId: true }
    });
    if (!event) throw new AppError("Evento no encontrado", 404);
    if (event.artistProfileId) artistIds.add(event.artistProfileId);
    else throw new AppError("No puedes asociar media a un evento global", 403);
  }

  if (input.campaignId) {
    const campaign = await prisma.campaign.findFirst({
      where: { id: input.campaignId, deletedAt: null },
      select: { artistProfileId: true }
    });
    if (!campaign) throw new AppError("Campana no encontrada", 404);
    if (campaign.artistProfileId) artistIds.add(campaign.artistProfileId);
    else throw new AppError("No puedes asociar media a una campana global", 403);
  }

  if (input.opportunityId) {
    const opportunity = await prisma.opportunity.findFirst({
      where: { id: input.opportunityId, deletedAt: null },
      select: { authorId: true }
    });
    if (!opportunity) throw new AppError("Oportunidad no encontrada", 404);
    if (opportunity.authorId !== user.id) throw new AppError("No puedes asociar media a esta oportunidad", 403);
  }

  if (input.articleId) {
    const article = await prisma.article.findFirst({
      where: { id: input.articleId, deletedAt: null },
      select: { authorId: true }
    });
    if (!article) throw new AppError("Articulo no encontrado", 404);
    if (article.authorId !== user.id) throw new AppError("No puedes asociar media a este articulo", 403);
  }

  for (const artistProfileId of artistIds) {
    if (!(await canManageArtistProfile(user, artistProfileId))) {
      throw new AppError("No puedes asociar media a este perfil artistico", 403);
    }
  }

  if (artistIds.size === 0 && user.role !== "ARTIST" && user.role !== "MANAGER") {
    throw new AppError("La media debe asociarse a un perfil artistico o contenido permitido", 400);
  }
}

export const mediaService = {
  async upload(input: UploadMediaInput, user: AuthUser) {
    await assertCanAttachMedia(input, user);
    const result = await uploadToCloudinary({ file: input.file, resourceType: input.resourceType, folder: "perfilartistico/media" });
    return mediaRepository.create({
      uploaderId: user.id,
      resourceType: input.mediaType,
      altText: input.altText,
      artistProfileId: input.artistProfileId,
      portfolioItemId: input.portfolioItemId,
      eventId: input.eventId,
      campaignId: input.campaignId,
      opportunityId: input.opportunityId,
      articleId: input.articleId,
      publicId: result.public_id,
      url: result.secure_url,
      secureUrl: result.secure_url,
      thumbnailUrl: result.thumbnail_url,
      format: result.format,
      bytes: result.bytes,
      width: result.width,
      height: result.height,
      duration: typeof result.duration === "number" ? Math.round(result.duration) : undefined
    });
  },
  list(user: AuthUser) {
    return mediaRepository.list(user.id, user.role === "PLATFORM_ADMIN");
  },
  async remove(id: string, user: AuthUser) {
    const asset = await mediaRepository.findById(id);
    if (!asset) throw new AppError("Media no encontrada", 404);

    if (user.role !== "PLATFORM_ADMIN" && asset.uploaderId !== user.id) {
      const relatedArtistId =
        asset.artistProfileId ??
        asset.portfolioItem?.artistProfileId ??
        asset.event?.artistProfileId ??
        asset.campaign?.artistProfileId;

      const ownsEditorialAsset =
        asset.opportunity?.authorId === user.id ||
        asset.article?.authorId === user.id;

      if (!ownsEditorialAsset && (!relatedArtistId || !(await canManageArtistProfile(user, relatedArtistId)))) {
        throw new AppError("No puedes eliminar esta media", 403);
      }
    }

    return mediaRepository.softDelete(id);
  }
};
