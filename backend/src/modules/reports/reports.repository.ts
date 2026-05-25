import { prisma } from "../../prisma/client";

export const reportsRepository = {
  create(input: { targetType: string; targetId: string; reason: string; details?: string | null; reporterId: string }) {
    return prisma.report.create({ data: input });
  },
  list() {
    return prisma.report.findMany({
      where: { deletedAt: null },
      include: { reporter: { select: { id: true, displayName: true, email: true } }, reviewer: { select: { id: true, displayName: true } } },
      orderBy: { createdAt: "desc" }
    });
  },
  updateStatus(id: string, status: string, reviewerId: string) {
    return prisma.report.update({ where: { id }, data: { status: status as never, reviewedById: reviewerId } });
  }
};
