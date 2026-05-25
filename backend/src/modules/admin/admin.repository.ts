export const adminRepository = {
  settings() {
    return {
      platformName: "PerfilArtistico",
      modules: ["artists", "portfolio", "managers", "opportunities", "events", "campaigns", "analytics"]
    };
  },

  async activity() {
    const { prisma } = await import("../../prisma/client");
    return prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { user: { select: { id: true, displayName: true, email: true, role: true } } }
    });
  }
};
