import { prisma } from "../../prisma/client";
import type { AuthUser } from "../../shared/types";
import { canManageArtistProfile } from "../../middlewares/ownership.middleware";
import { AppError } from "../../utils/AppError";
import { buildPaginationMeta, getPagination } from "../../utils/pagination";
import type {
  CreateBookingRequestInput,
  CreateCollaborationRequestInput,
  CreateContactRequestInput,
  ListRequestsQuery
} from "./requests.schemas";
import { requestsRepository } from "./requests.repository";
import type { UnifiedRequest } from "./requests.types";

function unify(records: {
  contacts: Array<{ id: string; artistProfileId: string; name: string; email: string; message: string; status: string; createdAt: Date }>;
  bookings: Array<{ id: string; artistProfileId: string; name: string; email: string; message: string; status: string; createdAt: Date }>;
  collaborations: Array<{ id: string; artistProfileId: string; name: string; email: string; message: string | null; status: string; createdAt: Date }>;
}): UnifiedRequest[] {
  return [
    ...records.contacts.map((item) => ({ ...item, type: "contact" as const })),
    ...records.bookings.map((item) => ({ ...item, type: "booking" as const })),
    ...records.collaborations.map((item) => ({ ...item, type: "collaboration" as const }))
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

async function assertArtistExists(artistProfileId: string) {
  const artist = await prisma.artistProfile.findFirst({
    where: { id: artistProfileId, deletedAt: null },
    select: { id: true }
  });
  if (!artist) throw new AppError("Perfil artistico no encontrado", 404);
}

export const requestsService = {
  async createContact(input: CreateContactRequestInput, user?: AuthUser) {
    await assertArtistExists(input.artistProfileId);
    const request = await requestsRepository.createContact(input, user?.id);
    await prisma.activityLog.create({
      data: { userId: user?.id, action: "CONTACT_REQUEST_CREATED", entityType: "ContactRequest", entityId: request.id }
    });
    return request;
  },

  async createBooking(input: CreateBookingRequestInput, user?: AuthUser) {
    await assertArtistExists(input.artistProfileId);
    const request = await requestsRepository.createBooking(input, user?.id);
    await prisma.interactionEvent.create({
      data: { userId: user?.id, artistProfileId: input.artistProfileId, type: "BOOKING_REQUEST", targetType: "BookingRequest", targetId: request.id }
    });
    return request;
  },

  async createCollaboration(input: CreateCollaborationRequestInput, user?: AuthUser) {
    await assertArtistExists(input.artistProfileId);
    const request = await requestsRepository.createCollaboration(input, user?.id);
    await prisma.interactionEvent.create({
      data: { userId: user?.id, artistProfileId: input.artistProfileId, type: "COLLABORATION_REQUEST", targetType: "CollaborationRequest", targetId: request.id }
    });
    return request;
  },

  async listByArtist(artistProfileId: string, query: ListRequestsQuery, user: AuthUser) {
    if (!(await canManageArtistProfile(user, artistProfileId))) {
      throw new AppError("No puedes ver solicitudes de este artista", 403);
    }
    const pagination = getPagination(query);
    const allItems = unify(await requestsRepository.listByArtist(artistProfileId, query));
    const items = allItems.slice(pagination.skip, pagination.skip + pagination.take);
    return { items, meta: buildPaginationMeta(pagination.page, pagination.limit, allItems.length) };
  },

  async listAdmin(query: ListRequestsQuery) {
    const pagination = getPagination(query);
    const allItems = unify(await requestsRepository.listAdmin(query));
    const items = allItems.slice(pagination.skip, pagination.skip + pagination.take);
    return { items, meta: buildPaginationMeta(pagination.page, pagination.limit, allItems.length) };
  },

  async updateStatus(type: "contact" | "booking" | "collaboration", id: string, status: string, user: AuthUser) {
    const updated = await requestsRepository.updateStatus(type, id, status);
    await prisma.activityLog.create({
      data: { userId: user.id, action: "REQUEST_STATUS_UPDATED", entityType: type, entityId: id, metadata: { status } }
    });
    return updated;
  }
};
