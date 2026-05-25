import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { notificationsController } from "./notifications.controller";
import { notificationParamsSchema } from "./notifications.schemas";

export const notificationsRoutes = Router();

notificationsRoutes.get("/", authMiddleware, notificationsController.list);
notificationsRoutes.patch("/:id/read", authMiddleware, validate({ params: notificationParamsSchema }), notificationsController.markRead);
