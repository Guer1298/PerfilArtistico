import { Router } from "express";
import { optionalAuthMiddleware } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { analyticsController } from "./analytics.controller";
import { createInteractionEventSchema } from "./analytics.schemas";

export const analyticsRoutes = Router();

analyticsRoutes.post("/events", optionalAuthMiddleware, validate({ body: createInteractionEventSchema }), analyticsController.create);
