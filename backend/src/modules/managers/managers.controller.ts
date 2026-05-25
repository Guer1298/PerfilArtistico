import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { managersService } from "./managers.service";

export const managersController = {
  listAssignments: asyncHandler(async (_req, res) => successResponse(res, "Asignaciones encontradas", await managersService.listAssignments())),
  assign: asyncHandler(async (req, res) => successResponse(res, "Manager asignado", await managersService.assign(req.body.managerId, req.body.artistProfileId), 201)),
  remove: asyncHandler(async (req, res) => successResponse(res, "Asignacion archivada", await managersService.remove(req.params.id))),
  listMyArtists: asyncHandler(async (req, res) => successResponse(res, "Artistas asignados encontrados", await managersService.listMyArtists(req.user!))),
  dashboard: asyncHandler(async (req, res) => successResponse(res, "Dashboard de manager", await managersService.dashboard(req.user!))),
  listRequests: asyncHandler(async (req, res) => successResponse(res, "Solicitudes asignadas encontradas", await managersService.listRequests(req.user!))),
  listEvents: asyncHandler(async (req, res) => successResponse(res, "Eventos asignados encontrados", await managersService.listEvents(req.user!))),
  listCampaigns: asyncHandler(async (req, res) => successResponse(res, "Campanas asignadas encontradas", await managersService.listCampaigns(req.user!)))
};
