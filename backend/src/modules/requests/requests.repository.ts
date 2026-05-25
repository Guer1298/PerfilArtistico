import { RequestStatus } from "@prisma/client";
import { prisma } from "../../prisma/client";
import type {
  CreateBookingRequestInput,
  CreateCollaborationRequestInput,
  CreateContactRequestInput,
  ListRequestsQuery
} from "./requests.schemas";

export const requestsRepository = {
  createContact(input: CreateContactRequestInput, requesterId?: string) {
    return prisma.contactRequest.create({
      data: { ...input, requesterId },
      include: { artistProfile: { select: { id: true, stageName: true, ownerId: true } } }
    });
  },

  createBooking(input: CreateBookingRequestInput, requesterId?: string) {
    return prisma.bookingRequest.create({
      data: { ...input, requesterId },
      include: { artistProfile: { select: { id: true, stageName: true, ownerId: true } } }
    });
  },

  createCollaboration(input: CreateCollaborationRequestInput, requesterId?: string) {
    return prisma.collaborationRequest.create({
      data: { ...input, requesterId },
      include: { artistProfile: { select: { id: true, stageName: true, ownerId: true } } }
    });
  },

  async listByArtist(artistProfileId: string, query: ListRequestsQuery) {
    const where = {
      artistProfileId,
      deletedAt: null,
      status: query.status
    };

    const [contacts, bookings, collaborations] = await prisma.$transaction([
      query.type === "booking" || query.type === "collaboration"
        ? prisma.contactRequest.findMany({ where: { id: "__never__" } })
        : prisma.contactRequest.findMany({ where, orderBy: { createdAt: "desc" } }),
      query.type === "contact" || query.type === "collaboration"
        ? prisma.bookingRequest.findMany({ where: { id: "__never__" } })
        : prisma.bookingRequest.findMany({ where, orderBy: { createdAt: "desc" } }),
      query.type === "contact" || query.type === "booking"
        ? prisma.collaborationRequest.findMany({ where: { id: "__never__" } })
        : prisma.collaborationRequest.findMany({ where, orderBy: { createdAt: "desc" } })
    ]);

    return { contacts, bookings, collaborations };
  },

  async listAdmin(query: ListRequestsQuery) {
    const baseWhere = {
      deletedAt: null,
      status: query.status
    };

    const [contacts, bookings, collaborations] = await prisma.$transaction([
      query.type === "booking" || query.type === "collaboration"
        ? prisma.contactRequest.findMany({ where: { id: "__never__" } })
        : prisma.contactRequest.findMany({
            where: baseWhere,
            include: { artistProfile: { select: { id: true, stageName: true } } },
            orderBy: { createdAt: "desc" }
          }),
      query.type === "contact" || query.type === "collaboration"
        ? prisma.bookingRequest.findMany({ where: { id: "__never__" } })
        : prisma.bookingRequest.findMany({
            where: baseWhere,
            include: { artistProfile: { select: { id: true, stageName: true } } },
            orderBy: { createdAt: "desc" }
          }),
      query.type === "contact" || query.type === "booking"
        ? prisma.collaborationRequest.findMany({ where: { id: "__never__" } })
        : prisma.collaborationRequest.findMany({
            where: baseWhere,
            include: { artistProfile: { select: { id: true, stageName: true } } },
            orderBy: { createdAt: "desc" }
          })
    ]);

    return { contacts, bookings, collaborations };
  },

  updateStatus(type: "contact" | "booking" | "collaboration", id: string, status: string) {
    const data = { status: status as RequestStatus };

    if (type === "contact") {
      return prisma.contactRequest.update({ where: { id }, data });
    }
    if (type === "booking") {
      return prisma.bookingRequest.update({ where: { id }, data });
    }
    return prisma.collaborationRequest.update({ where: { id }, data });
  }
};
