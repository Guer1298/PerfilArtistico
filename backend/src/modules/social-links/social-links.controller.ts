import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { socialLinksService } from "./social-links.service";

export const socialLinksController = {
  listByArtist: asyncHandler(async (req, res) => successResponse(res, "Redes sociales encontradas", await socialLinksService.listByArtist(req.params.artistId))),
  create: asyncHandler(async (req, res) => successResponse(res, "Red social creada", await socialLinksService.create(req.params.artistId, req.body, req.user!), 201)),
  update: asyncHandler(async (req, res) => successResponse(res, "Red social actualizada", await socialLinksService.update(req.params.id, req.body, req.user!))),
  remove: asyncHandler(async (req, res) => successResponse(res, "Red social archivada", await socialLinksService.remove(req.params.id, req.user!)))
};
