import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { authController } from "./auth.controller";
import { changePasswordSchema, loginSchema, registerSchema } from "./auth.schemas";

export const authRoutes = Router();

authRoutes.post("/register", validate({ body: registerSchema }), authController.register);
authRoutes.post("/login", validate({ body: loginSchema }), authController.login);
authRoutes.get("/me", authMiddleware, authController.me);
authRoutes.post("/logout", authMiddleware, authController.logout);
authRoutes.patch(
  "/change-password",
  authMiddleware,
  validate({ body: changePasswordSchema }),
  authController.changePassword
);
