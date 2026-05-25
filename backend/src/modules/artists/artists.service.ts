import { ProfileStatus } from "@prisma/client";
import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import { buildPaginationMeta, getPagination } from "../../utils/pagination";
import { uniqueSlug } from "../../utils/slug";
import { prisma } from "../../prisma/client";
import { canManageArtistProfile } from "../../middlewares/ownership.middleware";
import type { CreateArtistInput, ListArtistsQuery, UpdateArtistInput } from "./artists.schemas";
import { artistsRepository } from "./artists.repository";

export const artistsService = {
  async listPublic(query: ListArtistsQuery) {
    const pagination = getPagination(query);
    const result = await artistsRepository.list(query, pagination, true);

    return {
      items: result.items,
      meta: buildPaginationMeta(pagination.page, pagination.limit, result.total)
    };
  },

  async listAdmin(query: ListArtistsQuery) {
    const pagination = getPagination(query);
    const result = await artistsRepository.list(query, pagination, false);

    return {
      items: result.items,
      meta: buildPaginationMeta(pagination.page, pagination.limit, result.total)
    };
  },

  async getPublicBySlug(slug: string, user?: AuthUser) {
    const artist = await artistsRepository.findBySlug(slug);
    if (!artist) {
      throw new AppError("Perfil artistico no encontrado", 404);
    }

    await artistsRepository.incrementViews(artist.id);
    await prisma.interactionEvent.create({
      data: {
        userId: user?.id,
        artistProfileId: artist.id,
        type: "PROFILE_VIEW",
        targetType: "ArtistProfile",
        targetId: artist.id
      }
    });

    return artist;
  },

  async getById(id: string) {
    const artist = await artistsRepository.findById(id);
    if (!artist) {
      throw new AppError("Perfil artistico no encontrado", 404);
    }

    return artist;
  },

  async create(input: CreateArtistInput, user: AuthUser) {
    let ownerId = input.ownerId;

    if (user.role === "ARTIST") {
      ownerId = user.id;
    }

    if (user.role === "MANAGER" || user.role === "FOLLOWER") {
      throw new AppError("No puedes crear perfiles artisticos con este rol", 403);
    }

    if (!ownerId) {
      throw new AppError("ownerId es requerido para crear perfiles como administrador", 400);
    }

    const existing = await prisma.artistProfile.findFirst({
      where: {
        ownerId,
        deletedAt: null
      },
      select: { id: true }
    });

    if (existing) {
      throw new AppError("Este usuario ya tiene un perfil artistico", 409);
    }

    const profile = await artistsRepository.create({
      ...input,
      ownerId,
      slug: uniqueSlug(input.stageName)
    });

    await prisma.user.update({
      where: { id: ownerId },
      data: { role: "ARTIST" }
    });

    return profile;
  },

  async update(id: string, input: UpdateArtistInput, user: AuthUser) {
    await this.getById(id);
    const allowed = await canManageArtistProfile(user, id);
    if (!allowed) {
      throw new AppError("No puedes editar este perfil artistico", 403);
    }

    return artistsRepository.update(id, input);
  },

  async updateStatus(id: string, status: ProfileStatus, user: AuthUser) {
    await this.getById(id);
    const allowed = await canManageArtistProfile(user, id);
    if (!allowed) {
      throw new AppError("No puedes cambiar el estado de este perfil", 403);
    }

    if (user.role !== "PLATFORM_ADMIN" && !["DRAFT", "PUBLISHED", "ARCHIVED"].includes(status)) {
      throw new AppError("Este estado solo puede asignarlo administracion", 403);
    }

    return artistsRepository.updateStatus(id, status);
  },

  async updateVerify(id: string, value: boolean) {
    await this.getById(id);
    return artistsRepository.updateVerify(id, value);
  },

  async updateFeature(id: string, value: boolean) {
    await this.getById(id);
    return artistsRepository.updateFeature(id, value);
  },

  async softDelete(id: string, user: AuthUser) {
    await this.getById(id);
    const allowed = await canManageArtistProfile(user, id);
    if (!allowed) {
      throw new AppError("No puedes archivar este perfil artistico", 403);
    }

    return artistsRepository.softDelete(id);
  }
};
