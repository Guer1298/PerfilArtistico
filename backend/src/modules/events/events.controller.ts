import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import type { ListEventsQuery } from "./events.schemas";
import { eventsService } from "./events.service";

export const eventsController = {
  listPublic: asyncHandler(async (req, res) => successResponse(res, "Eventos encontrados", await eventsService.listPublic(req.query as unknown as ListEventsQuery))),
  listAdmin: asyncHandler(async (req, res) => successResponse(res, "Eventos administrables encontrados", await eventsService.listAdmin(req.query as unknown as ListEventsQuery))),
  getBySlug: asyncHandler(async (req, res) => successResponse(res, "Evento encontrado", await eventsService.getBySlug(req.params.slug, req.user))),
  create: asyncHandler(async (req, res) => successResponse(res, "Evento creado", await eventsService.create(req.body, req.user!), 201)),
  update: asyncHandler(async (req, res) => successResponse(res, "Evento actualizado", await eventsService.update(req.params.id, req.body, req.user!))),
  updateStatus: asyncHandler(async (req, res) => successResponse(res, "Estado de evento actualizado", await eventsService.updateStatus(req.params.id, req.body.status, req.user!))),
  remove: asyncHandler(async (req, res) => successResponse(res, "Evento archivado", await eventsService.remove(req.params.id, req.user!)))
};
