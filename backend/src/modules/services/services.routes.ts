import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { servicesController } from "./services.controller";
import {
  createServiceSchema,
  serviceArtistParamsSchema,
  serviceParamsSchema,
  updateServiceSchema
} from "./services.schemas";

export const artistServicesRoutes = Router();
export const servicesRoutes = Router();

artistServicesRoutes.get(
  "/:artistId/services",
  validate({ params: serviceArtistParamsSchema }),
  servicesController.listByArtist
);
artistServicesRoutes.post(
  "/:artistId/services",
  authMiddleware,
  requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"),
  validate({ params: serviceArtistParamsSchema, body: createServiceSchema }),
  servicesController.create
);

servicesRoutes.patch(
  "/:id",
  authMiddleware,
  requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"),
  validate({ params: serviceParamsSchema, body: updateServiceSchema }),
  servicesController.update
);
servicesRoutes.delete(
  "/:id",
  authMiddleware,
  requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"),
  validate({ params: serviceParamsSchema }),
  servicesController.remove
);
