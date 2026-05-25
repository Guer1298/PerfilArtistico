import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { artistCategoriesController } from "./artist-categories.controller";
import { categoryParamsSchema, upsertArtistCategorySchema } from "./artist-categories.schemas";

export const artistCategoriesRoutes = Router();

artistCategoriesRoutes.get("/", artistCategoriesController.list);
artistCategoriesRoutes.post(
  "/",
  authMiddleware,
  requireRole("PLATFORM_ADMIN"),
  validate({ body: upsertArtistCategorySchema }),
  artistCategoriesController.create
);
artistCategoriesRoutes.patch(
  "/:id",
  authMiddleware,
  requireRole("PLATFORM_ADMIN"),
  validate({ params: categoryParamsSchema, body: upsertArtistCategorySchema.partial() }),
  artistCategoriesController.update
);
artistCategoriesRoutes.delete(
  "/:id",
  authMiddleware,
  requireRole("PLATFORM_ADMIN"),
  validate({ params: categoryParamsSchema }),
  artistCategoriesController.remove
);
