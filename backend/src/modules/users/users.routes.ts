import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { usersController } from "./users.controller";
import {
  listUsersQuerySchema,
  updateUserSchema,
  updateUserStatusSchema,
  userIdParamsSchema
} from "./users.schemas";

export const usersRoutes = Router();

usersRoutes.use(authMiddleware, requireRole("PLATFORM_ADMIN"));

usersRoutes.get("/", validate({ query: listUsersQuerySchema }), usersController.list);
usersRoutes.get("/:id", validate({ params: userIdParamsSchema }), usersController.getById);
usersRoutes.patch(
  "/:id",
  validate({ params: userIdParamsSchema, body: updateUserSchema }),
  usersController.update
);
usersRoutes.patch(
  "/:id/status",
  validate({ params: userIdParamsSchema, body: updateUserStatusSchema }),
  usersController.updateStatus
);
usersRoutes.delete("/:id", validate({ params: userIdParamsSchema }), usersController.remove);
