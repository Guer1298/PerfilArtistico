import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { artistCategoriesService } from "./artist-categories.service";

export const artistCategoriesController = {
  list: asyncHandler(async (_req, res) => {
    const data = await artistCategoriesService.list();
    return successResponse(res, "Categorias artisticas encontradas", data);
  }),

  create: asyncHandler(async (req, res) => {
    const data = await artistCategoriesService.create(req.body);
    return successResponse(res, "Categoria artistica creada", data, 201);
  }),

  update: asyncHandler(async (req, res) => {
    const data = await artistCategoriesService.update(req.params.id, req.body);
    return successResponse(res, "Categoria artistica actualizada", data);
  }),

  remove: asyncHandler(async (req, res) => {
    const data = await artistCategoriesService.remove(req.params.id);
    return successResponse(res, "Categoria artistica archivada", data);
  })
};
