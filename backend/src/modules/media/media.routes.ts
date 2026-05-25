import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { mediaController } from "./media.controller";
import { mediaIdParamsSchema, uploadMediaSchema } from "./media.schemas";

export const mediaRoutes = Router();

mediaRoutes.post("/upload", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ body: uploadMediaSchema }), mediaController.upload);
mediaRoutes.get("/", authMiddleware, mediaController.list);
mediaRoutes.delete("/:id", authMiddleware, validate({ params: mediaIdParamsSchema }), mediaController.remove);
