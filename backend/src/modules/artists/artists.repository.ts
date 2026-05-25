import { Prisma, ProfileStatus } from "@prisma/client";
import { prisma } from "../../prisma/client";
import type { CreateArtistInput, ListArtistsQuery, UpdateArtistInput } from "./artists.schemas";

const artistInclude = {
  category: true,
  owner: {
    select: {
      id: true,
      displayName: true,
      email: true
    }
  },
  disciplines: {
    include: {
      discipline: true
    }
  },
  portfolioItems: {
    where: {
      deletedAt: null,
      status: "PUBLISHED"
    },
    orderBy: [{ isFeatured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
    take: 6
  },
  services: {
    where: {
      deletedAt: null,
      isActive: true
    },
    take: 6
  },
  socialLinks: {
    where: {
      deletedAt: null,
      isPublic: true
    },
    orderBy: { order: "asc" }
  },
  reviews: {
    where: {
      deletedAt: null,
      isPublished: true
    },
    include: {
      reviewer: {
        select: {
          id: true,
          displayName: true,
          avatarUrl: true
        }
      }
    },
    take: 5,
    orderBy: { createdAt: "desc" }
  }
} satisfies Prisma.ArtistProfileInclude;

function buildWhere(query: ListArtistsQuery, publicOnly: boolean): Prisma.ArtistProfileWhereInput {
  const where: Prisma.ArtistProfileWhereInput = {
    deletedAt: null
  };

  if (publicOnly) {
    where.status = ProfileStatus.PUBLISHED;
  } else if (query.status) {
    where.status = query.status;
  }

  if (query.search) {
    where.OR = [
      { stageName: { contains: query.search, mode: "insensitive" } },
      { legalName: { contains: query.search, mode: "insensitive" } },
      { biography: { contains: query.search, mode: "insensitive" } },
      { city: { contains: query.search, mode: "insensitive" } }
    ];
  }

  if (query.city) {
    where.city = { contains: query.city, mode: "insensitive" };
  }

  if (query.country) {
    where.country = { contains: query.country, mode: "insensitive" };
  }

  if (query.artistType) {
    where.artistType = query.artistType;
  }

  if (query.verified !== undefined) {
    where.isVerified = query.verified;
  }

  if (query.featured !== undefined) {
    where.isFeatured = query.featured;
  }

  if (query.availability) {
    where.availability = { contains: query.availability, mode: "insensitive" };
  }

  if (query.discipline) {
    where.disciplines = {
      some: {
        discipline: {
          OR: [
            { slug: query.discipline },
            { name: { contains: query.discipline, mode: "insensitive" } }
          ]
        }
      }
    };
  }

  return where;
}

function buildOrderBy(sort: ListArtistsQuery["sort"]): Prisma.ArtistProfileOrderByWithRelationInput[] {
  if (sort === "popular") {
    return [{ followerCount: "desc" }, { profileViews: "desc" }];
  }

  if (sort === "views") {
    return [{ profileViews: "desc" }];
  }

  if (sort === "followers") {
    return [{ followerCount: "desc" }];
  }

  if (sort === "featured") {
    return [{ isFeatured: "desc" }, { profileViews: "desc" }];
  }

  return [{ createdAt: "desc" }];
}

export const artistsRepository = {
  async list(query: ListArtistsQuery, pagination: { skip: number; take: number }, publicOnly = true) {
    const where = buildWhere(query, publicOnly);
    const [items, total] = await prisma.$transaction([
      prisma.artistProfile.findMany({
        where,
        include: artistInclude,
        orderBy: buildOrderBy(query.sort),
        skip: pagination.skip,
        take: pagination.take
      }),
      prisma.artistProfile.count({ where })
    ]);

    return { items, total };
  },

  findById(id: string) {
    return prisma.artistProfile.findFirst({
      where: { id, deletedAt: null },
      include: artistInclude
    });
  },

  findBySlug(slug: string) {
    return prisma.artistProfile.findFirst({
      where: {
        slug,
        status: "PUBLISHED",
        deletedAt: null
      },
      include: {
        ...artistInclude,
        experiences: {
          where: { deletedAt: null },
          orderBy: [{ order: "asc" }, { startDate: "desc" }]
        },
        achievements: {
          where: { deletedAt: null },
          orderBy: [{ order: "asc" }, { achievedAt: "desc" }]
        },
        educations: {
          where: { deletedAt: null },
          orderBy: [{ order: "asc" }, { startYear: "desc" }]
        },
        events: {
          where: { deletedAt: null, status: "PUBLISHED" },
          orderBy: { startsAt: "asc" },
          take: 6
        },
        campaigns: {
          where: { deletedAt: null, status: "ACTIVE" },
          orderBy: { createdAt: "desc" },
          take: 6
        }
      }
    });
  },

  async create(input: CreateArtistInput & { ownerId: string; slug: string }) {
    const { disciplineIds, ...data } = input;
    return prisma.artistProfile.create({
      data: {
        ...data,
        publishedAt: data.status === "PUBLISHED" ? new Date() : undefined,
        disciplines: {
          create: disciplineIds.map((disciplineId) => ({
            disciplineId
          }))
        }
      },
      include: artistInclude
    });
  },

  async update(id: string, input: UpdateArtistInput) {
    const { disciplineIds, ...data } = input;

    return prisma.$transaction(async (tx) => {
      if (disciplineIds) {
        await tx.artistDiscipline.deleteMany({
          where: { artistProfileId: id }
        });
        if (disciplineIds.length > 0) {
          await tx.artistDiscipline.createMany({
            data: disciplineIds.map((disciplineId) => ({
              artistProfileId: id,
              disciplineId
            })),
            skipDuplicates: true
          });
        }
      }

      return tx.artistProfile.update({
        where: { id },
        data,
        include: artistInclude
      });
    });
  },

  updateStatus(id: string, status: ProfileStatus) {
    return prisma.artistProfile.update({
      where: { id },
      data: {
        status,
        publishedAt: status === "PUBLISHED" ? new Date() : undefined
      },
      include: artistInclude
    });
  },

  updateVerify(id: string, value: boolean) {
    return prisma.artistProfile.update({
      where: { id },
      data: { isVerified: value },
      include: artistInclude
    });
  },

  updateFeature(id: string, value: boolean) {
    return prisma.artistProfile.update({
      where: { id },
      data: { isFeatured: value },
      include: artistInclude
    });
  },

  incrementViews(id: string) {
    return prisma.artistProfile.update({
      where: { id },
      data: { profileViews: { increment: 1 } },
      select: { id: true }
    });
  },

  softDelete(id: string) {
    return prisma.artistProfile.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: "ARCHIVED"
      },
      include: artistInclude
    });
  }
};
