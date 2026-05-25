import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { experiencesController } from "./experiences.controller";
import {
  createExperienceSchema,
  experienceArtistParamsSchema,
  experienceParamsSchema,
  updateExperienceSchema
} from "./experiences.schemas";

export const artistExperiencesRoutes = Router();
export const experiencesRoutes = Router();

artistExperiencesRoutes.get("/:artistId/experience", validate({ params: experienceArtistParamsSchema }), experiencesController.listByArtist);
artistExperiencesRoutes.post(
  "/:artistId/experience",
  authMiddleware,
  requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"),
  validate({ params: experienceArtistParamsSchema, body: createExperienceSchema }),
  experiencesController.create
);
experiencesRoutes.patch(
  "/:id",
  authMiddleware,
  requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"),
  validate({ params: experienceParamsSchema, body: updateExperienceSchema }),
  experiencesController.update
);
experiencesRoutes.delete(
  "/:id",
  authMiddleware,
  requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"),
  validate({ params: experienceParamsSchema }),
  experiencesController.remove
);
