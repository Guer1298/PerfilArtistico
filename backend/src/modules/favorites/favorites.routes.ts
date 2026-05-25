import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { favoritesController } from "./favorites.controller";
import { favoriteArtistParamsSchema } from "./favorites.schemas";

export const artistFavoritesRoutes = Router();
export const meFavoritesRoutes = Router();

artistFavoritesRoutes.post("/:artistId/favorite", authMiddleware, requireRole("FOLLOWER"), validate({ params: favoriteArtistParamsSchema }), favoritesController.favorite);
artistFavoritesRoutes.delete("/:artistId/favorite", authMiddleware, requireRole("FOLLOWER"), validate({ params: favoriteArtistParamsSchema }), favoritesController.unfavorite);
meFavoritesRoutes.get("/favorites", authMiddleware, requireRole("FOLLOWER", "PLATFORM_ADMIN"), favoritesController.listMe);
