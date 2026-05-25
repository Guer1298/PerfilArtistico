import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import type { ListCampaignsQuery } from "./campaigns.schemas";
import { campaignsService } from "./campaigns.service";

export const campaignsController = {
  listPublic: asyncHandler(async (req, res) => successResponse(res, "Campanas encontradas", await campaignsService.listPublic(req.query as unknown as ListCampaignsQuery))),
  listAdmin: asyncHandler(async (req, res) => successResponse(res, "Campanas administrables encontradas", await campaignsService.listAdmin(req.query as unknown as ListCampaignsQuery))),
  getBySlug: asyncHandler(async (req, res) => successResponse(res, "Campana encontrada", await campaignsService.getBySlug(req.params.slug, req.user))),
  create: asyncHandler(async (req, res) => successResponse(res, "Campana creada", await campaignsService.create(req.body, req.user!), 201)),
  update: asyncHandler(async (req, res) => successResponse(res, "Campana actualizada", await campaignsService.update(req.params.id, req.body, req.user!))),
  updateStatus: asyncHandler(async (req, res) => successResponse(res, "Estado de campana actualizado", await campaignsService.updateStatus(req.params.id, req.body.status, req.user!))),
  remove: asyncHandler(async (req, res) => successResponse(res, "Campana archivada", await campaignsService.remove(req.params.id, req.user!)))
};
