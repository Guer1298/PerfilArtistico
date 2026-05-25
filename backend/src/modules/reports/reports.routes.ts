import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { reportsController } from "./reports.controller";
import { createReportSchema, reportParamsSchema, updateReportStatusSchema } from "./reports.schemas";

export const reportsRoutes = Router();
export const adminReportsRoutes = Router();

reportsRoutes.post("/", authMiddleware, validate({ body: createReportSchema }), reportsController.create);
adminReportsRoutes.get("/reports", authMiddleware, requireRole("PLATFORM_ADMIN"), reportsController.list);
adminReportsRoutes.patch("/reports/:id/status", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ params: reportParamsSchema, body: updateReportStatusSchema }), reportsController.updateStatus);
