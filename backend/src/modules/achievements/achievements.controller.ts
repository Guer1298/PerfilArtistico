import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { achievementsService } from "./achievements.service";

export const achievementsController = {
  listByArtist: asyncHandler(async (req, res) => successResponse(res, "Logros encontrados", await achievementsService.listByArtist(req.params.artistId))),
  create: asyncHandler(async (req, res) => successResponse(res, "Logro creado", await achievementsService.create(req.params.artistId, req.body, req.user!), 201)),
  update: asyncHandler(async (req, res) => successResponse(res, "Logro actualizado", await achievementsService.update(req.params.id, req.body, req.user!))),
  remove: asyncHandler(async (req, res) => successResponse(res, "Logro archivado", await achievementsService.remove(req.params.id, req.user!)))
};
