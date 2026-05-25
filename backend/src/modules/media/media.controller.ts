import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { mediaService } from "./media.service";

export const mediaController = {
  upload: asyncHandler(async (req, res) => successResponse(res, "Media subida", await mediaService.upload(req.body, req.user!), 201)),
  list: asyncHandler(async (req, res) => successResponse(res, "Media encontrada", await mediaService.list(req.user!))),
  remove: asyncHandler(async (req, res) => successResponse(res, "Media archivada", await mediaService.remove(req.params.id, req.user!)))
};
