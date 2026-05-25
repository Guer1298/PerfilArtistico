import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { homeService } from "./home.service";

export const homeController = {
  get: asyncHandler(async (req, res) => successResponse(res, "Home cargado", await homeService.get(Number(req.query.limit ?? 8))))
};
