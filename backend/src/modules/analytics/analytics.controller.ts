import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { analyticsService } from "./analytics.service";

export const analyticsController = {
  create: asyncHandler(async (req, res) => successResponse(res, "Evento registrado", await analyticsService.create(req.body, req.user, { ip: req.ip, userAgent: req.headers["user-agent"]?.toString() }), 201))
};
