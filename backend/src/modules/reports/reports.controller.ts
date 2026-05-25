import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { reportsService } from "./reports.service";

export const reportsController = {
  create: asyncHandler(async (req, res) => successResponse(res, "Reporte creado", await reportsService.create(req.body, req.user!), 201)),
  list: asyncHandler(async (_req, res) => successResponse(res, "Reportes encontrados", await reportsService.list())),
  updateStatus: asyncHandler(async (req, res) => successResponse(res, "Estado de reporte actualizado", await reportsService.updateStatus(req.params.id, req.body.status, req.user!)))
};
