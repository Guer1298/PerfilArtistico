import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { portfolioController } from "./portfolio.controller";
import {
  createPortfolioItemSchema,
  featurePortfolioItemSchema,
  portfolioArtistParamsSchema,
  portfolioItemParamsSchema,
  reorderPortfolioSchema,
  updatePortfolioItemSchema
} from "./portfolio.schemas";

export const artistPortfolioRoutes = Router();
export const portfolioRoutes = Router();

portfolioRoutes.get("/", portfolioController.listPublic);

artistPortfolioRoutes.get(
  "/:artistId/portfolio",
  validate({ params: portfolioArtistParamsSchema }),
  portfolioController.listByArtist
);
artistPortfolioRoutes.post(
  "/:artistId/portfolio",
  authMiddleware,
  requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"),
  validate({ params: portfolioArtistParamsSchema, body: createPortfolioItemSchema }),
  portfolioController.create
);

portfolioRoutes.patch(
  "/reorder",
  authMiddleware,
  requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"),
  validate({ body: reorderPortfolioSchema }),
  portfolioController.reorder
);
portfolioRoutes.patch(
  "/:id",
  authMiddleware,
  requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"),
  validate({ params: portfolioItemParamsSchema, body: updatePortfolioItemSchema }),
  portfolioController.update
);
portfolioRoutes.patch(
  "/:id/feature",
  authMiddleware,
  requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"),
  validate({ params: portfolioItemParamsSchema, body: featurePortfolioItemSchema }),
  portfolioController.updateFeature
);
portfolioRoutes.delete(
  "/:id",
  authMiddleware,
  requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"),
  validate({ params: portfolioItemParamsSchema }),
  portfolioController.remove
);
