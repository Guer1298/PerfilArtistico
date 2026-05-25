import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { dashboardController } from "./dashboard.controller";

export const dashboardRoutes = Router();
export const adminDashboardRoutes = Router();
export const artistDashboardRoutes = Router();

adminDashboardRoutes.get("/dashboard", authMiddleware, requireRole("PLATFORM_ADMIN"), dashboardController.platform);
adminDashboardRoutes.get("/dashboard/platform", authMiddleware, requireRole("PLATFORM_ADMIN"), dashboardController.platform);
artistDashboardRoutes.get("/dashboard", authMiddleware, requireRole("ARTIST"), dashboardController.artist);
dashboardRoutes.get("/manager", authMiddleware, requireRole("MANAGER"), dashboardController.manager);
