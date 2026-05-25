import type { AuthUser } from "../../shared/types";
import { analyticsRepository } from "./analytics.repository";
import type { CreateInteractionEventInput } from "./analytics.schemas";

export const analyticsService = {
  create(input: CreateInteractionEventInput, user?: AuthUser, meta?: { ip?: string; userAgent?: string }) {
    return analyticsRepository.create({ ...input, userId: user?.id, ip: meta?.ip, userAgent: meta?.userAgent });
  },
  recent: () => analyticsRepository.recent()
};
