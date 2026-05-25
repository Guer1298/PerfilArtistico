import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { followsService } from "./follows.service";

export const followsController = {
  follow: asyncHandler(async (req, res) => successResponse(res, "Artista seguido", await followsService.follow(req.params.artistId, req.user!), 201)),
  unfollow: asyncHandler(async (req, res) => successResponse(res, "Artista dejado de seguir", await followsService.unfollow(req.params.artistId, req.user!))),
  listMe: asyncHandler(async (req, res) => successResponse(res, "Artistas seguidos encontrados", await followsService.listMe(req.user!)))
};
