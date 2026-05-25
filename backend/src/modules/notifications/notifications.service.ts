import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import { notificationsRepository } from "./notifications.repository";

export const notificationsService = {
  list: (user: AuthUser) => notificationsRepository.list(user.id),
  async markRead(id: string, user: AuthUser) {
    const result = await notificationsRepository.markRead(id, user.id);
    if (result.count === 0) throw new AppError("Notificacion no encontrada", 404);
    return { id, isRead: true };
  }
};
