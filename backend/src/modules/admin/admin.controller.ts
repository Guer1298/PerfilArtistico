import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { adminService } from "./admin.service";

export const adminController = {
  settings: asyncHandler(async (_req, res) => successResponse(res, "Configuracion de plataforma", adminService.settings())),
  activity: asyncHandler(async (_req, res) => successResponse(res, "Actividad reciente", await adminService.activity()))
};
