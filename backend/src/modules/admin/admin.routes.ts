import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { adminController } from "./admin.controller";

export const adminRoutes = Router();

adminRoutes.get("/settings", authMiddleware, requireRole("PLATFORM_ADMIN"), adminController.settings);
adminRoutes.get("/activity", authMiddleware, requireRole("PLATFORM_ADMIN"), adminController.activity);
