import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { favoritesService } from "./favorites.service";

export const favoritesController = {
  favorite: asyncHandler(async (req, res) => successResponse(res, "Artista guardado", await favoritesService.favorite(req.params.artistId, req.user!), 201)),
  unfavorite: asyncHandler(async (req, res) => successResponse(res, "Artista removido de favoritos", await favoritesService.unfavorite(req.params.artistId, req.user!))),
  listMe: asyncHandler(async (req, res) => successResponse(res, "Favoritos encontrados", await favoritesService.listMe(req.user!)))
};
