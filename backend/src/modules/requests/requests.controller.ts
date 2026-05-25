import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import type { ListRequestsQuery } from "./requests.schemas";
import { requestsService } from "./requests.service";

export const requestsController = {
  createContact: asyncHandler(async (req, res) => {
    const data = await requestsService.createContact(req.body, req.user);
    return successResponse(res, "Solicitud de contacto creada", data, 201);
  }),
  createBooking: asyncHandler(async (req, res) => {
    const data = await requestsService.createBooking(req.body, req.user);
    return successResponse(res, "Solicitud de booking creada", data, 201);
  }),
  createCollaboration: asyncHandler(async (req, res) => {
    const data = await requestsService.createCollaboration(req.body, req.user);
    return successResponse(res, "Solicitud de colaboracion creada", data, 201);
  }),
  listArtistRequests: asyncHandler(async (req, res) => {
    const data = await requestsService.listByArtist(req.params.artistId, req.query as unknown as ListRequestsQuery, req.user!);
    return successResponse(res, "Solicitudes del artista encontradas", data);
  }),
  listAdminRequests: asyncHandler(async (req, res) => {
    const data = await requestsService.listAdmin(req.query as unknown as ListRequestsQuery);
    return successResponse(res, "Solicitudes globales encontradas", data);
  }),
  updateStatus: asyncHandler(async (req, res) => {
    const data = await requestsService.updateStatus(req.body.type, req.params.id, req.body.status, req.user!);
    return successResponse(res, "Estado de solicitud actualizado", data);
  })
};
