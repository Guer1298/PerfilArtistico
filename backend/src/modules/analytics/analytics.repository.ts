import { Prisma } from "@prisma/client";
import { prisma } from "../../prisma/client";
import type { CreateInteractionEventInput } from "./analytics.schemas";

export const analyticsRepository = {
  create(input: CreateInteractionEventInput & { userId?: string; ip?: string; userAgent?: string }) {
    const data: Prisma.InteractionEventUncheckedCreateInput = {
      type: input.type,
      userId: input.userId,
      artistProfileId: input.artistProfileId ?? undefined,
      targetType: input.targetType ?? undefined,
      targetId: input.targetId ?? undefined,
      metadata: input.metadata as Prisma.InputJsonValue | undefined,
      ip: input.ip,
      userAgent: input.userAgent
    };

    return prisma.interactionEvent.create({ data });
  },
  recent(limit = 20) {
    return prisma.interactionEvent.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { artistProfile: { select: { id: true, stageName: true, slug: true } } }
    });
  }
};
