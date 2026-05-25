import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { dashboardService } from "./dashboard.service";

export const dashboardController = {
  platform: asyncHandler(async (req, res) => successResponse(res, "Dashboard de plataforma", await dashboardService.platform(req.user!))),
  artist: asyncHandler(async (req, res) => successResponse(res, "Dashboard de artista", await dashboardService.artist(req.user!))),
  manager: asyncHandler(async (req, res) => successResponse(res, "Dashboard de manager", await dashboardService.manager(req.user!)))
};
