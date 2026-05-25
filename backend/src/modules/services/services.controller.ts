import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { servicesService } from "./services.service";

export const servicesController = {
  listByArtist: asyncHandler(async (req, res) => {
    const data = await servicesService.listByArtist(req.params.artistId);
    return successResponse(res, "Servicios encontrados", data);
  }),

  create: asyncHandler(async (req, res) => {
    const data = await servicesService.create(req.params.artistId, req.body, req.user!);
    return successResponse(res, "Servicio creado", data, 201);
  }),

  update: asyncHandler(async (req, res) => {
    const data = await servicesService.update(req.params.id, req.body, req.user!);
    return successResponse(res, "Servicio actualizado", data);
  }),

  remove: asyncHandler(async (req, res) => {
    const data = await servicesService.remove(req.params.id, req.user!);
    return successResponse(res, "Servicio archivado", data);
  })
};
