import { Prisma } from "@prisma/client";
import { prisma } from "../../prisma/client";
import { uniqueSlug } from "../../utils/slug";
import type { CreateOpportunityInput, ListOpportunitiesQuery, UpdateOpportunityInput } from "./opportunities.schemas";

function buildWhere(query: ListOpportunitiesQuery, publicOnly: boolean): Prisma.OpportunityWhereInput {
  const where: Prisma.OpportunityWhereInput = { deletedAt: null };
  where.status = publicOnly ? "OPEN" : query.status;

  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: "insensitive" } },
      { description: { contains: query.search, mode: "insensitive" } },
      { city: { contains: query.search, mode: "insensitive" } }
    ];
  }
  if (query.type) where.type = query.type;
  if (query.city) where.city = { contains: query.city, mode: "insensitive" };
  if (query.country) where.country = { contains: query.country, mode: "insensitive" };
  if (query.modality) where.modality = query.modality;
  if (query.featured !== undefined) where.isFeatured = query.featured;

  return where;
}

export const opportunitiesRepository = {
  async list(query: ListOpportunitiesQuery, pagination: { skip: number; take: number }, publicOnly = true) {
    const where = buildWhere(query, publicOnly);
    const [items, total] = await prisma.$transaction([
      prisma.opportunity.findMany({
        where,
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        skip: pagination.skip,
        take: pagination.take
      }),
      prisma.opportunity.count({ where })
    ]);
    return { items, total };
  },
  findBySlug(slug: string) {
    return prisma.opportunity.findFirst({
      where: { slug, status: "OPEN", deletedAt: null },
      include: { applications: { select: { id: true } } }
    });
  },
  findById(id: string) {
    return prisma.opportunity.findFirst({ where: { id, deletedAt: null } });
  },
  create(authorId: string, input: CreateOpportunityInput) {
    return prisma.opportunity.create({
      data: {
        ...input,
        authorId,
        slug: uniqueSlug(input.title),
        publishedAt: input.status === "OPEN" ? new Date() : undefined
      }
    });
  },
  update(id: string, input: UpdateOpportunityInput) {
    return prisma.opportunity.update({ where: { id }, data: input });
  },
  updateStatus(id: string, status: string) {
    return prisma.opportunity.update({
      where: { id },
      data: { status: status as never, publishedAt: status === "OPEN" ? new Date() : undefined }
    });
  },
  softDelete(id: string) {
    return prisma.opportunity.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" }
    });
  },
  incrementViews(id: string) {
    return prisma.opportunity.update({ where: { id }, data: { views: { increment: 1 } } });
  },
  createApplication(input: { opportunityId: string; artistProfileId: string; applicantId?: string; managerId?: string; coverLetter?: string | null; attachments: string[] }) {
    return prisma.opportunityApplication.create({ data: input });
  },
  listApplications(opportunityId: string) {
    return prisma.opportunityApplication.findMany({
      where: { opportunityId, deletedAt: null },
      include: { artistProfile: { select: { id: true, stageName: true, slug: true } } },
      orderBy: { createdAt: "desc" }
    });
  },
  updateApplicationStatus(id: string, status: string) {
    return prisma.opportunityApplication.update({
      where: { id },
      data: { status: status as never }
    });
  }
};
