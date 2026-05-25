import { prisma } from "../../prisma/client";
import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import { managersRepository } from "./managers.repository";

export const managersService = {
  listAssignments: () => managersRepository.listAssignments(),
  async assign(managerId: string, artistProfileId: string) {
    const manager = await prisma.user.findFirst({ where: { id: managerId, role: "MANAGER", deletedAt: null } });
    if (!manager) throw new AppError("Manager no encontrado", 404);
    const artist = await prisma.artistProfile.findFirst({ where: { id: artistProfileId, deletedAt: null } });
    if (!artist) throw new AppError("Perfil artistico no encontrado", 404);
    return managersRepository.assign(managerId, artistProfileId);
  },
  remove: (id: string) => managersRepository.remove(id),
  listMyArtists(user: AuthUser) {
    if (user.role !== "MANAGER") throw new AppError("Solo managers pueden ver artistas asignados", 403);
    return managersRepository.listMyArtists(user.id);
  },
  async dashboard(user: AuthUser) {
    const artists = await this.listMyArtists(user);
    const artistIds = artists.map((item) => item.artistProfileId);
    const [requests, events, campaigns] = await prisma.$transaction([
      prisma.contactRequest.count({ where: { artistProfileId: { in: artistIds }, deletedAt: null } }),
      prisma.event.count({ where: { artistProfileId: { in: artistIds }, deletedAt: null } }),
      prisma.campaign.count({ where: { artistProfileId: { in: artistIds }, deletedAt: null } })
    ]);
    return { totalArtists: artists.length, totalRequests: requests, totalEvents: events, totalCampaigns: campaigns, artists };
  },
  async listRequests(user: AuthUser) {
    if (user.role !== "MANAGER") throw new AppError("Solo managers pueden ver solicitudes asignadas", 403);
    const artistIds = await managersRepository.assignedArtistIds(user.id);
    const [contacts, bookings, collaborations] = await managersRepository.listRequests(artistIds);
    return [
      ...contacts.map((item) => ({ ...item, type: "contact" as const })),
      ...bookings.map((item) => ({ ...item, type: "booking" as const })),
      ...collaborations.map((item) => ({ ...item, type: "collaboration" as const }))
    ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  },
  async listEvents(user: AuthUser) {
    if (user.role !== "MANAGER") throw new AppError("Solo managers pueden ver eventos asignados", 403);
    return managersRepository.listEvents(await managersRepository.assignedArtistIds(user.id));
  },
  async listCampaigns(user: AuthUser) {
    if (user.role !== "MANAGER") throw new AppError("Solo managers pueden ver campanas asignadas", 403);
    return managersRepository.listCampaigns(await managersRepository.assignedArtistIds(user.id));
  }
};
