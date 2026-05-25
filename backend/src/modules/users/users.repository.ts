import { Prisma } from "@prisma/client";
import { prisma } from "../../prisma/client";
import type { ListUsersQuery, UpdateUserInput } from "./users.schemas";

const safeSelect = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  displayName: true,
  role: true,
  status: true,
  avatarUrl: true,
  phone: true,
  city: true,
  country: true,
  createdAt: true,
  updatedAt: true,
  artistProfile: {
    select: {
      id: true,
      slug: true,
      stageName: true
    }
  }
} satisfies Prisma.UserSelect;

export const usersRepository = {
  async list(query: ListUsersQuery, pagination: { skip: number; take: number }) {
    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      role: query.role,
      status: query.status
    };

    if (query.search) {
      where.OR = [
        { email: { contains: query.search, mode: "insensitive" } },
        { displayName: { contains: query.search, mode: "insensitive" } },
        { firstName: { contains: query.search, mode: "insensitive" } },
        { lastName: { contains: query.search, mode: "insensitive" } }
      ];
    }

    const [items, total] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        select: safeSelect,
        orderBy: { createdAt: "desc" },
        skip: pagination.skip,
        take: pagination.take
      }),
      prisma.user.count({ where })
    ]);

    return { items, total };
  },

  findById(id: string) {
    return prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: safeSelect
    });
  },

  update(id: string, input: UpdateUserInput) {
    return prisma.user.update({
      where: { id },
      data: input,
      select: safeSelect
    });
  },

  updateStatus(id: string, status: "ACTIVE" | "SUSPENDED" | "ARCHIVED") {
    return prisma.user.update({
      where: { id },
      data: { status },
      select: safeSelect
    });
  },

  softDelete(id: string) {
    return prisma.user.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: "ARCHIVED"
      },
      select: safeSelect
    });
  }
};
