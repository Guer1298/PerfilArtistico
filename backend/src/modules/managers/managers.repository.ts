import { prisma } from "../../prisma/client";

export const managersRepository = {
  listAssignments() {
    return prisma.managerArtist.findMany({
      where: { deletedAt: null },
      include: {
        manager: { select: { id: true, displayName: true, email: true } },
        artistProfile: { select: { id: true, slug: true, stageName: true, city: true } }
      },
      orderBy: { createdAt: "desc" }
    });
  },
  assign(managerId: string, artistProfileId: string) {
    return prisma.managerArtist.upsert({
      where: { managerId_artistProfileId: { managerId, artistProfileId } },
      update: { deletedAt: null },
      create: { managerId, artistProfileId }
    });
  },
  remove(id: string) {
    return prisma.managerArtist.update({ where: { id }, data: { deletedAt: new Date() } });
  },
  listMyArtists(managerId: string) {
    return prisma.managerArtist.findMany({
      where: { managerId, deletedAt: null },
      include: {
        artistProfile: {
          include: {
            disciplines: { include: { discipline: true } },
            portfolioItems: { where: { deletedAt: null }, take: 4 },
            contactRequests: { where: { deletedAt: null }, take: 3 }
          }
        }
      }
    });
  },
  async assignedArtistIds(managerId: string) {
    const assignments = await prisma.managerArtist.findMany({
      where: { managerId, deletedAt: null },
      select: { artistProfileId: true }
    });
    return assignments.map((assignment) => assignment.artistProfileId);
  },
  listRequests(artistProfileIds: string[]) {
    return prisma.$transaction([
      prisma.contactRequest.findMany({
        where: { artistProfileId: { in: artistProfileIds }, deletedAt: null },
        include: { artistProfile: { select: { id: true, stageName: true, slug: true } } },
        orderBy: { createdAt: "desc" },
        take: 50
      }),
      prisma.bookingRequest.findMany({
        where: { artistProfileId: { in: artistProfileIds }, deletedAt: null },
        include: { artistProfile: { select: { id: true, stageName: true, slug: true } } },
        orderBy: { createdAt: "desc" },
        take: 50
      }),
      prisma.collaborationRequest.findMany({
        where: { artistProfileId: { in: artistProfileIds }, deletedAt: null },
        include: { artistProfile: { select: { id: true, stageName: true, slug: true } } },
        orderBy: { createdAt: "desc" },
        take: 50
      })
    ]);
  },
  listEvents(artistProfileIds: string[]) {
    return prisma.event.findMany({
      where: { artistProfileId: { in: artistProfileIds }, deletedAt: null },
      include: { artistProfile: { select: { id: true, stageName: true, slug: true } } },
      orderBy: { startsAt: "desc" },
      take: 100
    });
  },
  listCampaigns(artistProfileIds: string[]) {
    return prisma.campaign.findMany({
      where: { artistProfileId: { in: artistProfileIds }, deletedAt: null },
      include: { artistProfile: { select: { id: true, stageName: true, slug: true } } },
      orderBy: { createdAt: "desc" },
      take: 100
    });
  }
};
