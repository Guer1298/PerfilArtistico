import { Router } from "express";
import { authMiddleware, optionalAuthMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { eventsController } from "./events.controller";
import { createEventSchema, eventIdParamsSchema, eventSlugParamsSchema, listEventsQuerySchema, updateEventSchema, updateEventStatusSchema } from "./events.schemas";

export const eventsRoutes = Router();
export const adminEventsRoutes = Router();

eventsRoutes.get("/", validate({ query: listEventsQuerySchema }), eventsController.listPublic);
eventsRoutes.post("/", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ body: createEventSchema }), eventsController.create);
eventsRoutes.patch("/:id", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: eventIdParamsSchema, body: updateEventSchema }), eventsController.update);
eventsRoutes.patch("/:id/status", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: eventIdParamsSchema, body: updateEventStatusSchema }), eventsController.updateStatus);
eventsRoutes.delete("/:id", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: eventIdParamsSchema }), eventsController.remove);
eventsRoutes.get("/:slug", optionalAuthMiddleware, validate({ params: eventSlugParamsSchema }), eventsController.getBySlug);

adminEventsRoutes.get("/events", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ query: listEventsQuerySchema }), eventsController.listAdmin);
