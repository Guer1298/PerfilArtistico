import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { disciplinesController } from "./disciplines.controller";
import { disciplineParamsSchema, upsertDisciplineSchema } from "./disciplines.schemas";

export const disciplinesRoutes = Router();

disciplinesRoutes.get("/", disciplinesController.list);
disciplinesRoutes.post(
  "/",
  authMiddleware,
  requireRole("PLATFORM_ADMIN"),
  validate({ body: upsertDisciplineSchema }),
  disciplinesController.create
);
disciplinesRoutes.patch(
  "/:id",
  authMiddleware,
  requireRole("PLATFORM_ADMIN"),
  validate({ params: disciplineParamsSchema, body: upsertDisciplineSchema.partial() }),
  disciplinesController.update
);
disciplinesRoutes.delete(
  "/:id",
  authMiddleware,
  requireRole("PLATFORM_ADMIN"),
  validate({ params: disciplineParamsSchema }),
  disciplinesController.remove
);
