import { prisma } from "../../prisma/client";

export const homeRepository = {
  async get(limit: number) {
    const [featuredArtists, recentArtists, mostViewedArtists, featuredPortfolio, events, campaigns, opportunities, categories, disciplines] = await prisma.$transaction([
      prisma.artistProfile.findMany({ where: { deletedAt: null, status: "PUBLISHED", isFeatured: true }, include: { disciplines: { include: { discipline: true } } }, take: limit, orderBy: { profileViews: "desc" } }),
      prisma.artistProfile.findMany({ where: { deletedAt: null, status: "PUBLISHED" }, include: { disciplines: { include: { discipline: true } } }, take: limit, orderBy: { createdAt: "desc" } }),
      prisma.artistProfile.findMany({ where: { deletedAt: null, status: "PUBLISHED" }, include: { disciplines: { include: { discipline: true } } }, take: limit, orderBy: { profileViews: "desc" } }),
      prisma.portfolioItem.findMany({ where: { deletedAt: null, status: "PUBLISHED", isFeatured: true }, include: { artistProfile: { select: { id: true, slug: true, stageName: true } } }, take: limit }),
      prisma.event.findMany({ where: { deletedAt: null, status: "PUBLISHED", startsAt: { gte: new Date() } }, include: { artistProfile: { select: { id: true, slug: true, stageName: true } } }, take: limit, orderBy: { startsAt: "asc" } }),
      prisma.campaign.findMany({ where: { deletedAt: null, status: "ACTIVE" }, include: { artistProfile: { select: { id: true, slug: true, stageName: true } } }, take: limit, orderBy: { createdAt: "desc" } }),
      prisma.opportunity.findMany({ where: { deletedAt: null, status: "OPEN" }, take: limit, orderBy: { createdAt: "desc" } }),
      prisma.artistCategory.findMany({ where: { deletedAt: null, isActive: true }, take: limit, orderBy: { name: "asc" } }),
      prisma.artisticDiscipline.findMany({ where: { deletedAt: null, isActive: true }, take: limit, orderBy: { name: "asc" } })
    ]);

    return { featuredArtists, recentArtists, mostViewedArtists, featuredPortfolio, upcomingEvents: events, activeCampaigns: campaigns, openOpportunities: opportunities, categories, disciplines };
  }
};
