import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { managersController } from "./managers.controller";
import { assignManagerSchema, managerArtistParamsSchema } from "./managers.schemas";

export const adminManagersRoutes = Router();
export const managerRoutes = Router();

adminManagersRoutes.get("/manager-artists", authMiddleware, requireRole("PLATFORM_ADMIN"), managersController.listAssignments);
adminManagersRoutes.post("/manager-artists", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ body: assignManagerSchema }), managersController.assign);
adminManagersRoutes.delete("/manager-artists/:id", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ params: managerArtistParamsSchema }), managersController.remove);

managerRoutes.get("/artists", authMiddleware, requireRole("MANAGER"), managersController.listMyArtists);
managerRoutes.get("/requests", authMiddleware, requireRole("MANAGER"), managersController.listRequests);
managerRoutes.get("/events", authMiddleware, requireRole("MANAGER"), managersController.listEvents);
managerRoutes.get("/campaigns", authMiddleware, requireRole("MANAGER"), managersController.listCampaigns);
managerRoutes.get("/dashboard", authMiddleware, requireRole("MANAGER"), managersController.dashboard);
