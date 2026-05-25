import { prisma } from "../../prisma/client";

export const catalogRepository = {
  async search(q = "", limit = 12) {
    const contains = q.trim();
    const [artists, portfolio, events, campaigns, opportunities, articles] = await prisma.$transaction([
      prisma.artistProfile.findMany({ where: { deletedAt: null, status: "PUBLISHED", stageName: { contains, mode: "insensitive" } }, take: limit }),
      prisma.portfolioItem.findMany({ where: { deletedAt: null, status: "PUBLISHED", title: { contains, mode: "insensitive" } }, take: limit }),
      prisma.event.findMany({ where: { deletedAt: null, status: "PUBLISHED", title: { contains, mode: "insensitive" } }, take: limit }),
      prisma.campaign.findMany({ where: { deletedAt: null, status: "ACTIVE", title: { contains, mode: "insensitive" } }, take: limit }),
      prisma.opportunity.findMany({ where: { deletedAt: null, status: "OPEN", title: { contains, mode: "insensitive" } }, take: limit }),
      prisma.article.findMany({ where: { deletedAt: null, status: "PUBLISHED", title: { contains, mode: "insensitive" } }, take: limit })
    ]);
    return { artists, portfolio, events, campaigns, opportunities, articles };
  },
  featured(limit = 12) {
    return prisma.artistProfile.findMany({ where: { deletedAt: null, status: "PUBLISHED", isFeatured: true }, take: limit, orderBy: { profileViews: "desc" } });
  },
  trending(limit = 12) {
    return prisma.artistProfile.findMany({ where: { deletedAt: null, status: "PUBLISHED" }, take: limit, orderBy: [{ followerCount: "desc" }, { profileViews: "desc" }] });
  }
};
