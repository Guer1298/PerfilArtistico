import { prisma } from "../../prisma/client";
import type { CreateServiceInput, UpdateServiceInput } from "./services.schemas";

export const servicesRepository = {
  listByArtist(artistProfileId: string) {
    return prisma.serviceOffer.findMany({
      where: {
        artistProfileId,
        deletedAt: null,
        isActive: true
      },
      orderBy: { createdAt: "desc" }
    });
  },

  findById(id: string) {
    return prisma.serviceOffer.findFirst({
      where: { id, deletedAt: null }
    });
  },

  create(artistProfileId: string, input: CreateServiceInput) {
    return prisma.serviceOffer.create({
      data: {
        ...input,
        artistProfileId
      }
    });
  },

  update(id: string, input: UpdateServiceInput) {
    return prisma.serviceOffer.update({
      where: { id },
      data: input
    });
  },

  softDelete(id: string) {
    return prisma.serviceOffer.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false
      }
    });
  }
};
