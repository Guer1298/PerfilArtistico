import { prisma } from "../../prisma/client";
import type { SocialLinkInput, SocialLinkUpdateInput } from "./social-links.schemas";

export const socialLinksRepository = {
  listByArtist: (artistProfileId: string) =>
    prisma.socialLink.findMany({
      where: { artistProfileId, deletedAt: null, isPublic: true },
      orderBy: { order: "asc" }
    }),
  findById: (id: string) => prisma.socialLink.findFirst({ where: { id, deletedAt: null } }),
  create: (artistProfileId: string, input: SocialLinkInput) =>
    prisma.socialLink.create({ data: { ...input, artistProfileId } }),
  update: (id: string, input: SocialLinkUpdateInput) =>
    prisma.socialLink.update({ where: { id }, data: input }),
  softDelete: (id: string) =>
    prisma.socialLink.update({ where: { id }, data: { deletedAt: new Date() } })
};
