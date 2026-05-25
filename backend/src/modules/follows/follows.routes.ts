import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { followsController } from "./follows.controller";
import { followArtistParamsSchema } from "./follows.schemas";

export const artistFollowsRoutes = Router();
export const meFollowsRoutes = Router();

artistFollowsRoutes.post("/:artistId/follow", authMiddleware, requireRole("FOLLOWER"), validate({ params: followArtistParamsSchema }), followsController.follow);
artistFollowsRoutes.delete("/:artistId/follow", authMiddleware, requireRole("FOLLOWER"), validate({ params: followArtistParamsSchema }), followsController.unfollow);
meFollowsRoutes.get("/follows", authMiddleware, requireRole("FOLLOWER", "PLATFORM_ADMIN"), followsController.listMe);
