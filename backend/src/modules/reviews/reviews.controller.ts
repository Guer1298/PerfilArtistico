import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { reviewsService } from "./reviews.service";

export const reviewsController = {
  listByArtist: asyncHandler(async (req, res) => successResponse(res, "Resenas encontradas", await reviewsService.listByArtist(req.params.artistId))),
  create: asyncHandler(async (req, res) => successResponse(res, "Resena creada", await reviewsService.create(req.params.artistId, req.body, req.user!), 201)),
  update: asyncHandler(async (req, res) => successResponse(res, "Resena actualizada", await reviewsService.update(req.params.id, req.body, req.user!))),
  remove: asyncHandler(async (req, res) => successResponse(res, "Resena eliminada", await reviewsService.remove(req.params.id, req.user!)))
};
