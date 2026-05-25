import { canManageArtistProfile } from "../../middlewares/ownership.middleware";
import { prisma } from "../../prisma/client";
import type { AuthUser } from "../../shared/types";
import { AppError } from "../../utils/AppError";
import { buildPaginationMeta, getPagination } from "../../utils/pagination";
import type { ApplyOpportunityInput, CreateOpportunityInput, ListOpportunitiesQuery, UpdateOpportunityInput } from "./opportunities.schemas";
import { opportunitiesRepository } from "./opportunities.repository";

export const opportunitiesService = {
  async listPublic(query: ListOpportunitiesQuery) {
    const pagination = getPagination(query);
    const result = await opportunitiesRepository.list(query, pagination, true);
    return { items: result.items, meta: buildPaginationMeta(pagination.page, pagination.limit, result.total) };
  },
  async listAdmin(query: ListOpportunitiesQuery) {
    const pagination = getPagination(query);
    const result = await opportunitiesRepository.list(query, pagination, false);
    return { items: result.items, meta: buildPaginationMeta(pagination.page, pagination.limit, result.total) };
  },
  async getBySlug(slug: string, user?: AuthUser) {
    const item = await opportunitiesRepository.findBySlug(slug);
    if (!item) throw new AppError("Oportunidad no encontrada", 404);
    await opportunitiesRepository.incrementViews(item.id);
    await prisma.interactionEvent.create({
      data: { userId: user?.id, type: "OPPORTUNITY_VIEW", targetType: "Opportunity", targetId: item.id }
    });
    return item;
  },
  async create(input: CreateOpportunityInput, user: AuthUser) {
    if (user.role !== "PLATFORM_ADMIN") throw new AppError("Solo administracion crea oportunidades globales", 403);
    return opportunitiesRepository.create(user.id, input);
  },
  async update(id: string, input: UpdateOpportunityInput, user: AuthUser) {
    if (user.role !== "PLATFORM_ADMIN") throw new AppError("No puedes editar esta oportunidad", 403);
    await this.getInternal(id);
    return opportunitiesRepository.update(id, input);
  },
  async updateStatus(id: string, status: string, user: AuthUser) {
    if (user.role !== "PLATFORM_ADMIN") throw new AppError("No puedes cambiar esta oportunidad", 403);
    await this.getInternal(id);
    return opportunitiesRepository.updateStatus(id, status);
  },
  async remove(id: string, user: AuthUser) {
    if (user.role !== "PLATFORM_ADMIN") throw new AppError("No puedes archivar esta oportunidad", 403);
    await this.getInternal(id);
    return opportunitiesRepository.softDelete(id);
  },
  async apply(id: string, input: ApplyOpportunityInput, user: AuthUser) {
    const opportunity = await this.getInternal(id);
    if (opportunity.status !== "OPEN") throw new AppError("La oportunidad no esta abierta", 400);

    let artistProfileId = input.artistProfileId ?? user.artistProfileId;
    if (!artistProfileId) throw new AppError("artistProfileId es requerido", 400);

    if (!(await canManageArtistProfile(user, artistProfileId))) {
      throw new AppError("No puedes aplicar con este artista", 403);
    }

    const application = await opportunitiesRepository.createApplication({
      opportunityId: id,
      artistProfileId,
      applicantId: user.role === "ARTIST" ? user.id : undefined,
      managerId: user.role === "MANAGER" ? user.id : undefined,
      coverLetter: input.coverLetter,
      attachments: input.attachments
    });

    await prisma.interactionEvent.create({
      data: { userId: user.id, artistProfileId, type: "OPPORTUNITY_APPLICATION", targetType: "Opportunity", targetId: id }
    });

    return application;
  },
  async listApplications(id: string, user: AuthUser) {
    if (user.role !== "PLATFORM_ADMIN") throw new AppError("No puedes ver estas aplicaciones", 403);
    await this.getInternal(id);
    return opportunitiesRepository.listApplications(id);
  },
  async updateApplicationStatus(id: string, status: string, user: AuthUser) {
    if (user.role !== "PLATFORM_ADMIN") throw new AppError("No puedes actualizar esta aplicacion", 403);
    return opportunitiesRepository.updateApplicationStatus(id, status);
  },
  async getInternal(id: string) {
    const item = await opportunitiesRepository.findById(id);
    if (!item) throw new AppError("Oportunidad no encontrada", 404);
    return item;
  }
};
