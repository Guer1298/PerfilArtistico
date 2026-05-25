import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { experiencesService } from "./experiences.service";

export const experiencesController = {
  listByArtist: asyncHandler(async (req, res) => {
    const data = await experiencesService.listByArtist(req.params.artistId);
    return successResponse(res, "Experiencias encontradas", data);
  }),
  create: asyncHandler(async (req, res) => {
    const data = await experiencesService.create(req.params.artistId, req.body, req.user!);
    return successResponse(res, "Experiencia creada", data, 201);
  }),
  update: asyncHandler(async (req, res) => {
    const data = await experiencesService.update(req.params.id, req.body, req.user!);
    return successResponse(res, "Experiencia actualizada", data);
  }),
  remove: asyncHandler(async (req, res) => {
    const data = await experiencesService.remove(req.params.id, req.user!);
    return successResponse(res, "Experiencia archivada", data);
  })
};
