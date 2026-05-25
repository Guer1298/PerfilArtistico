import { Router } from "express";
import { authMiddleware, optionalAuthMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { requestsController } from "./requests.controller";
import {
  listRequestsQuerySchema,
  requestArtistParamsSchema,
  updateRequestStatusParamsSchema,
  updateRequestStatusSchema
} from "./requests.schemas";

export const artistRequestsRoutes = Router();
export const adminRequestsRoutes = Router();

artistRequestsRoutes.get(
  "/:artistId/requests",
  authMiddleware,
  requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"),
  validate({ params: requestArtistParamsSchema, query: listRequestsQuerySchema }),
  requestsController.listArtistRequests
);

adminRequestsRoutes.get(
  "/requests",
  authMiddleware,
  requireRole("PLATFORM_ADMIN"),
  validate({ query: listRequestsQuerySchema }),
  requestsController.listAdminRequests
);
adminRequestsRoutes.patch(
  "/requests/:id/status",
  authMiddleware,
  requireRole("PLATFORM_ADMIN"),
  validate({ params: updateRequestStatusParamsSchema, body: updateRequestStatusSchema }),
  requestsController.updateStatus
);

export const publicRequestAuth = optionalAuthMiddleware;
