import { canManageArtistProfile } from "../../middlewares/ownership.middleware";
import { prisma } from "../../prisma/client";
import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import { buildPaginationMeta, getPagination } from "../../utils/pagination";
import type { CreateCampaignInput, ListCampaignsQuery, UpdateCampaignInput } from "./campaigns.schemas";
import { campaignsRepository } from "./campaigns.repository";

async function resolveArtistForWrite(user: AuthUser, artistProfileId?: string | null) {
  if (user.role === "PLATFORM_ADMIN" && !artistProfileId) return null;
  const resolved = artistProfileId ?? user.artistProfileId;
  if (!resolved) throw new AppError("artistProfileId es requerido", 400);
  if (!(await canManageArtistProfile(user, resolved))) throw new AppError("No puedes gestionar campanas de este artista", 403);
  return resolved;
}

export const campaignsService = {
  async listPublic(query: ListCampaignsQuery) {
    const pagination = getPagination(query);
    const result = await campaignsRepository.list(query, pagination, true);
    return { items: result.items, meta: buildPaginationMeta(pagination.page, pagination.limit, result.total) };
  },
  async listAdmin(query: ListCampaignsQuery) {
    const pagination = getPagination(query);
    const result = await campaignsRepository.list(query, pagination, false);
    return { items: result.items, meta: buildPaginationMeta(pagination.page, pagination.limit, result.total) };
  },
  async getBySlug(slug: string, user?: AuthUser) {
    const campaign = await campaignsRepository.findBySlug(slug);
    if (!campaign) throw new AppError("Campana no encontrada", 404);
    await campaignsRepository.incrementViews(campaign.id);
    await prisma.interactionEvent.create({ data: { userId: user?.id, artistProfileId: campaign.artistProfileId, type: "CAMPAIGN_VIEW", targetType: "Campaign", targetId: campaign.id } });
    return campaign;
  },
  async create(input: CreateCampaignInput, user: AuthUser) {
    const artistProfileId = await resolveArtistForWrite(user, input.artistProfileId);
    return campaignsRepository.create(user.id, {
      ...input,
      artistProfileId,
      isFeatured: user.role === "PLATFORM_ADMIN" ? input.isFeatured : false
    });
  },
  async update(id: string, input: UpdateCampaignInput, user: AuthUser) {
    const campaign = await this.getInternal(id);
    if (campaign.artistProfileId) {
      if (!(await canManageArtistProfile(user, campaign.artistProfileId))) throw new AppError("No puedes editar esta campana", 403);
    } else if (user.role !== "PLATFORM_ADMIN") throw new AppError("No puedes editar esta campana global", 403);

    const data: UpdateCampaignInput = { ...input };
    if (data.artistProfileId && data.artistProfileId !== campaign.artistProfileId) {
      if (!(await canManageArtistProfile(user, data.artistProfileId))) {
        throw new AppError("No puedes mover esta campana a otro artista", 403);
      }
    }
    if (user.role !== "PLATFORM_ADMIN") {
      delete data.artistProfileId;
      delete data.isFeatured;
    }

    return campaignsRepository.update(id, data);
  },
  async updateStatus(id: string, status: string, user: AuthUser) {
    await this.update(id, {}, user);
    return campaignsRepository.updateStatus(id, status);
  },
  async remove(id: string, user: AuthUser) {
    await this.update(id, {}, user);
    return campaignsRepository.softDelete(id);
  },
  async getInternal(id: string) {
    const campaign = await campaignsRepository.findById(id);
    if (!campaign) throw new AppError("Campana no encontrada", 404);
    return campaign;
  }
};
