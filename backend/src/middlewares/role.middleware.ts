import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "@prisma/client";
import { AppError } from "../utils/AppError";

export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new AppError("Autenticacion requerida", 401));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError("No tienes permiso para esta accion", 403));
      return;
    }

    next();
  };
}
