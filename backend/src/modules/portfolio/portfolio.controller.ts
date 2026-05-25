import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { portfolioService } from "./portfolio.service";

export const portfolioController = {
  listPublic: asyncHandler(async (req, res) => {
    const data = await portfolioService.listPublic(req.query);
    return successResponse(res, "Portafolios encontrados", data);
  }),

  listByArtist: asyncHandler(async (req, res) => {
    const data = await portfolioService.listByArtist(req.params.artistId);
    return successResponse(res, "Portafolio encontrado", data);
  }),

  create: asyncHandler(async (req, res) => {
    const data = await portfolioService.create(req.params.artistId, req.body, req.user!);
    return successResponse(res, "Item de portafolio creado", data, 201);
  }),

  update: asyncHandler(async (req, res) => {
    const data = await portfolioService.update(req.params.id, req.body, req.user!);
    return successResponse(res, "Item de portafolio actualizado", data);
  }),

  updateFeature: asyncHandler(async (req, res) => {
    const data = await portfolioService.updateFeature(req.params.id, req.body.value, req.user!);
    return successResponse(res, "Destacado de portafolio actualizado", data);
  }),

  reorder: asyncHandler(async (req, res) => {
    const data = await portfolioService.reorder(req.body.items, req.user!);
    return successResponse(res, "Portafolio reordenado", data);
  }),

  remove: asyncHandler(async (req, res) => {
    const data = await portfolioService.remove(req.params.id, req.user!);
    return successResponse(res, "Item de portafolio archivado", data);
  })
};
