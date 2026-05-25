import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { educationService } from "./education.service";

export const educationController = {
  listByArtist: asyncHandler(async (req, res) => successResponse(res, "Formacion encontrada", await educationService.listByArtist(req.params.artistId))),
  create: asyncHandler(async (req, res) => successResponse(res, "Formacion creada", await educationService.create(req.params.artistId, req.body, req.user!), 201)),
  update: asyncHandler(async (req, res) => successResponse(res, "Formacion actualizada", await educationService.update(req.params.id, req.body, req.user!))),
  remove: asyncHandler(async (req, res) => successResponse(res, "Formacion archivada", await educationService.remove(req.params.id, req.user!)))
};
