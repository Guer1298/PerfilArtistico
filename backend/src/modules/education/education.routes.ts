import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { educationController } from "./education.controller";
import { createEducationSchema, educationArtistParamsSchema, educationParamsSchema, updateEducationSchema } from "./education.schemas";

export const artistEducationRoutes = Router();
export const educationRoutes = Router();

artistEducationRoutes.get("/:artistId/education", validate({ params: educationArtistParamsSchema }), educationController.listByArtist);
artistEducationRoutes.post("/:artistId/education", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: educationArtistParamsSchema, body: createEducationSchema }), educationController.create);
educationRoutes.patch("/:id", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: educationParamsSchema, body: updateEducationSchema }), educationController.update);
educationRoutes.delete("/:id", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: educationParamsSchema }), educationController.remove);
