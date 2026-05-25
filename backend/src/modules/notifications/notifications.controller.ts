import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { notificationsService } from "./notifications.service";

export const notificationsController = {
  list: asyncHandler(async (req, res) => successResponse(res, "Notificaciones encontradas", await notificationsService.list(req.user!))),
  markRead: asyncHandler(async (req, res) => successResponse(res, "Notificacion leida", await notificationsService.markRead(req.params.id, req.user!)))
};
