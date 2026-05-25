import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { achievementsController } from "./achievements.controller";
import { achievementArtistParamsSchema, achievementParamsSchema, createAchievementSchema, updateAchievementSchema } from "./achievements.schemas";

export const artistAchievementsRoutes = Router();
export const achievementsRoutes = Router();

artistAchievementsRoutes.get("/:artistId/achievements", validate({ params: achievementArtistParamsSchema }), achievementsController.listByArtist);
artistAchievementsRoutes.post("/:artistId/achievements", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: achievementArtistParamsSchema, body: createAchievementSchema }), achievementsController.create);
achievementsRoutes.patch("/:id", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: achievementParamsSchema, body: updateAchievementSchema }), achievementsController.update);
achievementsRoutes.delete("/:id", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: achievementParamsSchema }), achievementsController.remove);
