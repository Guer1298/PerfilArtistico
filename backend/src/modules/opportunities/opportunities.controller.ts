import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import type { ListOpportunitiesQuery } from "./opportunities.schemas";
import { opportunitiesService } from "./opportunities.service";

export const opportunitiesController = {
  listPublic: asyncHandler(async (req, res) => successResponse(res, "Oportunidades encontradas", await opportunitiesService.listPublic(req.query as unknown as ListOpportunitiesQuery))),
  listAdmin: asyncHandler(async (req, res) => successResponse(res, "Oportunidades administrables encontradas", await opportunitiesService.listAdmin(req.query as unknown as ListOpportunitiesQuery))),
  getBySlug: asyncHandler(async (req, res) => successResponse(res, "Oportunidad encontrada", await opportunitiesService.getBySlug(req.params.slug, req.user))),
  create: asyncHandler(async (req, res) => successResponse(res, "Oportunidad creada", await opportunitiesService.create(req.body, req.user!), 201)),
  update: asyncHandler(async (req, res) => successResponse(res, "Oportunidad actualizada", await opportunitiesService.update(req.params.id, req.body, req.user!))),
  updateStatus: asyncHandler(async (req, res) => successResponse(res, "Estado de oportunidad actualizado", await opportunitiesService.updateStatus(req.params.id, req.body.status, req.user!))),
  remove: asyncHandler(async (req, res) => successResponse(res, "Oportunidad archivada", await opportunitiesService.remove(req.params.id, req.user!))),
  apply: asyncHandler(async (req, res) => successResponse(res, "Aplicacion enviada", await opportunitiesService.apply(req.params.id, req.body, req.user!), 201)),
  listApplications: asyncHandler(async (req, res) => successResponse(res, "Aplicaciones encontradas", await opportunitiesService.listApplications(req.params.id, req.user!))),
  updateApplicationStatus: asyncHandler(async (req, res) => successResponse(res, "Estado de aplicacion actualizado", await opportunitiesService.updateApplicationStatus(req.params.id, req.body.status, req.user!)))
};
