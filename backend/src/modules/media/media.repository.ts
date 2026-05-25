import { prisma } from "../../prisma/client";
import type { UploadMediaInput } from "./media.schemas";

export const mediaRepository = {
  create(input: Omit<UploadMediaInput, "file" | "resourceType" | "mediaType"> & { uploaderId: string; url: string; secureUrl?: string; publicId?: string; format?: string; bytes?: number; width?: number; height?: number; duration?: number; thumbnailUrl?: string | null; resourceType: UploadMediaInput["mediaType"] }) {
    return prisma.mediaAsset.create({ data: input });
  },
  list(userId: string, isAdmin: boolean) {
    return prisma.mediaAsset.findMany({
      where: { deletedAt: null, uploaderId: isAdmin ? undefined : userId },
      orderBy: { createdAt: "desc" }
    });
  },
  findById(id: string) {
    return prisma.mediaAsset.findFirst({
      where: { id, deletedAt: null },
      include: {
        portfolioItem: { select: { artistProfileId: true } },
        event: { select: { artistProfileId: true } },
        campaign: { select: { artistProfileId: true } },
        opportunity: { select: { authorId: true } },
        article: { select: { authorId: true } }
      }
    });
  },
  softDelete(id: string) {
    return prisma.mediaAsset.update({ where: { id }, data: { deletedAt: new Date() } });
  }
};
