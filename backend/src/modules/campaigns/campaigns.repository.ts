import { Prisma } from "@prisma/client";
import { prisma } from "../../prisma/client";
import { uniqueSlug } from "../../utils/slug";
import type { CreateCampaignInput, ListCampaignsQuery, UpdateCampaignInput } from "./campaigns.schemas";

function buildWhere(query: ListCampaignsQuery, publicOnly: boolean): Prisma.CampaignWhereInput {
  const where: Prisma.CampaignWhereInput = { deletedAt: null, status: publicOnly ? "ACTIVE" : query.status };
  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: "insensitive" } },
      { description: { contains: query.search, mode: "insensitive" } }
    ];
  }
  if (query.type) where.type = query.type;
  if (query.artistProfileId) where.artistProfileId = query.artistProfileId;
  if (query.featured !== undefined) where.isFeatured = query.featured;
  return where;
}

export const campaignsRepository = {
  async list(query: ListCampaignsQuery, pagination: { skip: number; take: number }, publicOnly = true) {
    const where = buildWhere(query, publicOnly);
    const [items, total] = await prisma.$transaction([
      prisma.campaign.findMany({
        where,
        include: { artistProfile: { select: { id: true, slug: true, stageName: true } } },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        skip: pagination.skip,
        take: pagination.take
      }),
      prisma.campaign.count({ where })
    ]);
    return { items, total };
  },
  findBySlug(slug: string) {
    return prisma.campaign.findFirst({
      where: { slug, status: "ACTIVE", deletedAt: null },
      include: { artistProfile: { select: { id: true, slug: true, stageName: true } } }
    });
  },
  findById(id: string) {
    return prisma.campaign.findFirst({ where: { id, deletedAt: null } });
  },
  create(ownerId: string, input: CreateCampaignInput) {
    return prisma.campaign.create({ data: { ...input, ownerId, slug: uniqueSlug(input.title) } });
  },
  update(id: string, input: UpdateCampaignInput) {
    return prisma.campaign.update({ where: { id }, data: input });
  },
  updateStatus(id: string, status: string) {
    return prisma.campaign.update({ where: { id }, data: { status: status as never } });
  },
  incrementViews(id: string) {
    return prisma.campaign.update({ where: { id }, data: { views: { increment: 1 } } });
  },
  softDelete(id: string) {
    return prisma.campaign.update({ where: { id }, data: { deletedAt: new Date(), status: "ARCHIVED" } });
  }
};
