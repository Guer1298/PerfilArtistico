import { prisma } from "../../prisma/client";

export const dashboardRepository = {
  async platform() {
    const [users, artists, portfolio, events, campaigns, opportunities, requests, interactions, activity] = await prisma.$transaction([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.artistProfile.count({ where: { deletedAt: null } }),
      prisma.portfolioItem.count({ where: { deletedAt: null } }),
      prisma.event.count({ where: { deletedAt: null } }),
      prisma.campaign.count({ where: { deletedAt: null } }),
      prisma.opportunity.count({ where: { deletedAt: null } }),
      prisma.contactRequest.count({ where: { deletedAt: null } }),
      prisma.interactionEvent.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
      prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 20 })
    ]);
    return { users, artists, portfolio, events, campaigns, opportunities, requests, interactions, activity };
  },
  async artist(artistProfileId: string) {
    const [profile, requests, portfolio, events, campaigns, interactions] = await prisma.$transaction([
      prisma.artistProfile.findUnique({ where: { id: artistProfileId } }),
      prisma.contactRequest.count({ where: { artistProfileId, deletedAt: null } }),
      prisma.portfolioItem.count({ where: { artistProfileId, deletedAt: null } }),
      prisma.event.count({ where: { artistProfileId, deletedAt: null } }),
      prisma.campaign.count({ where: { artistProfileId, deletedAt: null } }),
      prisma.interactionEvent.findMany({ where: { artistProfileId }, orderBy: { createdAt: "desc" }, take: 20 })
    ]);
    return { profile, requests, portfolio, events, campaigns, interactions };
  }
};
