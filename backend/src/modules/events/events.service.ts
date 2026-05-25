import { canManageArtistProfile } from "../../middlewares/ownership.middleware";
import { prisma } from "../../prisma/client";
import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import { buildPaginationMeta, getPagination } from "../../utils/pagination";
import type { CreateEventInput, ListEventsQuery, UpdateEventInput } from "./events.schemas";
import { eventsRepository } from "./events.repository";

async function resolveArtistForWrite(user: AuthUser, artistProfileId?: string | null) {
  if (user.role === "PLATFORM_ADMIN" && !artistProfileId) return null;
  const resolved = artistProfileId ?? user.artistProfileId;
  if (!resolved) throw new AppError("artistProfileId es requerido", 400);
  if (!(await canManageArtistProfile(user, resolved))) throw new AppError("No puedes gestionar eventos de este artista", 403);
  return resolved;
}

export const eventsService = {
  async listPublic(query: ListEventsQuery) {
    const pagination = getPagination(query);
    const result = await eventsRepository.list(query, pagination, true);
    return { items: result.items, meta: buildPaginationMeta(pagination.page, pagination.limit, result.total) };
  },
  async listAdmin(query: ListEventsQuery) {
    const pagination = getPagination(query);
    const result = await eventsRepository.list(query, pagination, false);
    return { items: result.items, meta: buildPaginationMeta(pagination.page, pagination.limit, result.total) };
  },
  async getBySlug(slug: string, user?: AuthUser) {
    const event = await eventsRepository.findBySlug(slug);
    if (!event) throw new AppError("Evento no encontrado", 404);
    await eventsRepository.incrementViews(event.id);
    await prisma.interactionEvent.create({ data: { userId: user?.id, artistProfileId: event.artistProfileId, type: "EVENT_VIEW", targetType: "Event", targetId: event.id } });
    return event;
  },
  async create(input: CreateEventInput, user: AuthUser) {
    const artistProfileId = await resolveArtistForWrite(user, input.artistProfileId);
    return eventsRepository.create(user.id, {
      ...input,
      artistProfileId,
      type: user.role === "PLATFORM_ADMIN" ? input.type : "ARTIST_EVENT",
      isFeatured: user.role === "PLATFORM_ADMIN" ? input.isFeatured : false
    });
  },
  async update(id: string, input: UpdateEventInput, user: AuthUser) {
    const event = await this.getInternal(id);
    if (event.artistProfileId) {
      if (!(await canManageArtistProfile(user, event.artistProfileId))) throw new AppError("No puedes editar este evento", 403);
    } else if (user.role !== "PLATFORM_ADMIN") throw new AppError("No puedes editar este evento global", 403);

    const data: UpdateEventInput = { ...input };
    if (data.artistProfileId && data.artistProfileId !== event.artistProfileId) {
      if (!(await canManageArtistProfile(user, data.artistProfileId))) {
        throw new AppError("No puedes mover este evento a otro artista", 403);
      }
    }
    if (user.role !== "PLATFORM_ADMIN") {
      delete data.artistProfileId;
      delete data.isFeatured;
      delete data.type;
    }

    return eventsRepository.update(id, data);
  },
  async updateStatus(id: string, status: string, user: AuthUser) {
    await this.update(id, {}, user);
    return eventsRepository.updateStatus(id, status);
  },
  async remove(id: string, user: AuthUser) {
    await this.update(id, {}, user);
    return eventsRepository.softDelete(id);
  },
  async getInternal(id: string) {
    const event = await eventsRepository.findById(id);
    if (!event) throw new AppError("Evento no encontrado", 404);
    return event;
  }
};
