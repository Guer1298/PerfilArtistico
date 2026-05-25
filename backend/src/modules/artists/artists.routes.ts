import { Router } from "express";
import { authMiddleware, optionalAuthMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { artistsController } from "./artists.controller";
import {
  artistIdParamsSchema,
  artistSlugParamsSchema,
  booleanFlagSchema,
  createArtistSchema,
  listArtistsQuerySchema,
  updateArtistSchema,
  updateArtistStatusSchema
} from "./artists.schemas";

export const artistsRoutes = Router();
export const adminArtistsRoutes = Router();

artistsRoutes.get("/", validate({ query: listArtistsQuerySchema }), artistsController.listPublic);
artistsRoutes.post(
  "/",
  authMiddleware,
  requireRole("ARTIST", "PLATFORM_ADMIN"),
  validate({ body: createArtistSchema }),
  artistsController.create
);
artistsRoutes.patch(
  "/:id",
  authMiddleware,
  requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"),
  validate({ params: artistIdParamsSchema, body: updateArtistSchema }),
  artistsController.update
);
artistsRoutes.patch(
  "/:id/status",
  authMiddleware,
  requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"),
  validate({ params: artistIdParamsSchema, body: updateArtistStatusSchema }),
  artistsController.updateStatus
);
artistsRoutes.patch(
  "/:id/verify",
  authMiddleware,
  requireRole("PLATFORM_ADMIN"),
  validate({ params: artistIdParamsSchema, body: booleanFlagSchema }),
  artistsController.updateVerify
);
artistsRoutes.patch(
  "/:id/feature",
  authMiddleware,
  requireRole("PLATFORM_ADMIN"),
  validate({ params: artistIdParamsSchema, body: booleanFlagSchema }),
  artistsController.updateFeature
);
artistsRoutes.delete(
  "/:id",
  authMiddleware,
  requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"),
  validate({ params: artistIdParamsSchema }),
  artistsController.remove
);
artistsRoutes.get(
  "/:slug",
  optionalAuthMiddleware,
  validate({ params: artistSlugParamsSchema }),
  artistsController.getPublicBySlug
);

adminArtistsRoutes.get(
  "/artists",
  authMiddleware,
  requireRole("PLATFORM_ADMIN"),
  validate({ query: listArtistsQuerySchema }),
  artistsController.listAdmin
);
