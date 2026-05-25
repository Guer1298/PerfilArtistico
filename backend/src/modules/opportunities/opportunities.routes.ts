import { Router } from "express";
import { authMiddleware, optionalAuthMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { opportunitiesController } from "./opportunities.controller";
import {
  applicationIdParamsSchema,
  applyOpportunitySchema,
  createOpportunitySchema,
  listOpportunitiesQuerySchema,
  opportunityIdParamsSchema,
  opportunitySlugParamsSchema,
  updateApplicationStatusSchema,
  updateOpportunitySchema,
  updateOpportunityStatusSchema
} from "./opportunities.schemas";

export const opportunitiesRoutes = Router();
export const opportunityApplicationsRoutes = Router();
export const adminOpportunitiesRoutes = Router();

opportunitiesRoutes.get("/", validate({ query: listOpportunitiesQuerySchema }), opportunitiesController.listPublic);
opportunitiesRoutes.post("/", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ body: createOpportunitySchema }), opportunitiesController.create);
opportunitiesRoutes.patch("/:id", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ params: opportunityIdParamsSchema, body: updateOpportunitySchema }), opportunitiesController.update);
opportunitiesRoutes.patch("/:id/status", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ params: opportunityIdParamsSchema, body: updateOpportunityStatusSchema }), opportunitiesController.updateStatus);
opportunitiesRoutes.delete("/:id", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ params: opportunityIdParamsSchema }), opportunitiesController.remove);
opportunitiesRoutes.post("/:id/apply", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: opportunityIdParamsSchema, body: applyOpportunitySchema }), opportunitiesController.apply);
opportunitiesRoutes.get("/:id/applications", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ params: opportunityIdParamsSchema }), opportunitiesController.listApplications);
opportunitiesRoutes.get("/:slug", optionalAuthMiddleware, validate({ params: opportunitySlugParamsSchema }), opportunitiesController.getBySlug);

opportunityApplicationsRoutes.patch("/:id/status", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ params: applicationIdParamsSchema, body: updateApplicationStatusSchema }), opportunitiesController.updateApplicationStatus);

adminOpportunitiesRoutes.get("/opportunities", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ query: listOpportunitiesQuerySchema }), opportunitiesController.listAdmin);
