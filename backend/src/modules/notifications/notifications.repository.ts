import { prisma } from "../../prisma/client";

export const notificationsRepository = {
  list(userId: string) {
    return prisma.notification.findMany({ where: { userId, deletedAt: null }, orderBy: { createdAt: "desc" } });
  },
  markRead(id: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id, userId, deletedAt: null },
      data: { isRead: true, readAt: new Date() }
    });
  }
};
