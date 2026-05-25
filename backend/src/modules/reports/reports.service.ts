import type { AuthUser } from "../../shared/types";
import { reportsRepository } from "./reports.repository";
import { prisma } from "../../prisma/client";

export const reportsService = {
  async create(input: { targetType: string; targetId: string; reason: string; details?: string | null }, user: AuthUser) {
    const report = await reportsRepository.create({ ...input, reporterId: user.id });
    await prisma.activityLog.create({ data: { userId: user.id, action: "REPORT_CREATED", entityType: input.targetType, entityId: input.targetId } });
    return report;
  },
  list: () => reportsRepository.list(),
  updateStatus: (id: string, status: string, user: AuthUser) => reportsRepository.updateStatus(id, status, user.id)
};
