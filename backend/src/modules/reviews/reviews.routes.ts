import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { reviewsController } from "./reviews.controller";
import { createReviewSchema, reviewArtistParamsSchema, reviewParamsSchema, updateReviewSchema } from "./reviews.schemas";

export const artistReviewsRoutes = Router();
export const reviewsRoutes = Router();

artistReviewsRoutes.get("/:artistId/reviews", validate({ params: reviewArtistParamsSchema }), reviewsController.listByArtist);
artistReviewsRoutes.post("/:artistId/reviews", authMiddleware, requireRole("FOLLOWER"), validate({ params: reviewArtistParamsSchema, body: createReviewSchema }), reviewsController.create);
reviewsRoutes.patch("/:id", authMiddleware, validate({ params: reviewParamsSchema, body: updateReviewSchema }), reviewsController.update);
reviewsRoutes.delete("/:id", authMiddleware, validate({ params: reviewParamsSchema }), reviewsController.remove);
