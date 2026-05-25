import { Prisma } from "@prisma/client";
import { prisma } from "../../prisma/client";
import { uniqueSlug } from "../../utils/slug";
import type { CreateEventInput, ListEventsQuery, UpdateEventInput } from "./events.schemas";

function buildWhere(query: ListEventsQuery, publicOnly: boolean): Prisma.EventWhereInput {
  const where: Prisma.EventWhereInput = { deletedAt: null, status: publicOnly ? "PUBLISHED" : query.status };
  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: "insensitive" } },
      { description: { contains: query.search, mode: "insensitive" } },
      { city: { contains: query.search, mode: "insensitive" } }
    ];
  }
  if (query.city) where.city = { contains: query.city, mode: "insensitive" };
  if (query.country) where.country = { contains: query.country, mode: "insensitive" };
  if (query.artistProfileId) where.artistProfileId = query.artistProfileId;
  if (query.featured !== undefined) where.isFeatured = query.featured;
  return where;
}

export const eventsRepository = {
  async list(query: ListEventsQuery, pagination: { skip: number; take: number }, publicOnly = true) {
    const where = buildWhere(query, publicOnly);
    const [items, total] = await prisma.$transaction([
      prisma.event.findMany({
        where,
        include: { artistProfile: { select: { id: true, slug: true, stageName: true } } },
        orderBy: [{ isFeatured: "desc" }, { startsAt: "asc" }],
        skip: pagination.skip,
        take: pagination.take
      }),
      prisma.event.count({ where })
    ]);
    return { items, total };
  },
  findBySlug(slug: string) {
    return prisma.event.findFirst({
      where: { slug, status: "PUBLISHED", deletedAt: null },
      include: { artistProfile: { select: { id: true, slug: true, stageName: true } } }
    });
  },
  findById(id: string) {
    return prisma.event.findFirst({ where: { id, deletedAt: null } });
  },
  create(ownerId: string, input: CreateEventInput) {
    return prisma.event.create({
      data: {
        ...input,
        ownerId,
        slug: uniqueSlug(input.title)
      }
    });
  },
  update(id: string, input: UpdateEventInput) {
    return prisma.event.update({ where: { id }, data: input });
  },
  updateStatus(id: string, status: string) {
    return prisma.event.update({ where: { id }, data: { status: status as never } });
  },
  incrementViews(id: string) {
    return prisma.event.update({ where: { id }, data: { views: { increment: 1 } } });
  },
  softDelete(id: string) {
    return prisma.event.update({ where: { id }, data: { deletedAt: new Date(), status: "ARCHIVED" } });
  }
};
