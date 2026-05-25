import { Router } from "express";
import { authMiddleware, optionalAuthMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { campaignsController } from "./campaigns.controller";
import { campaignIdParamsSchema, campaignSlugParamsSchema, createCampaignSchema, listCampaignsQuerySchema, updateCampaignSchema, updateCampaignStatusSchema } from "./campaigns.schemas";

export const campaignsRoutes = Router();
export const adminCampaignsRoutes = Router();

campaignsRoutes.get("/", validate({ query: listCampaignsQuerySchema }), campaignsController.listPublic);
campaignsRoutes.post("/", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ body: createCampaignSchema }), campaignsController.create);
campaignsRoutes.patch("/:id", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: campaignIdParamsSchema, body: updateCampaignSchema }), campaignsController.update);
campaignsRoutes.patch("/:id/status", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: campaignIdParamsSchema, body: updateCampaignStatusSchema }), campaignsController.updateStatus);
campaignsRoutes.delete("/:id", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: campaignIdParamsSchema }), campaignsController.remove);
campaignsRoutes.get("/:slug", optionalAuthMiddleware, validate({ params: campaignSlugParamsSchema }), campaignsController.getBySlug);

adminCampaignsRoutes.get("/campaigns", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ query: listCampaignsQuerySchema }), campaignsController.listAdmin);
