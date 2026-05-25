import { Prisma } from "@prisma/client";
import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";
import { errorResponse } from "../utils/response";
import { logger } from "../utils/logger";

export function errorMiddleware(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (error instanceof AppError) {
    return errorResponse(res, error.message, error.errors, error.statusCode);
  }

  if (error instanceof ZodError) {
    return errorResponse(
      res,
      "La solicitud contiene datos invalidos",
      error.flatten(),
      422
    );
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return errorResponse(res, "Ya existe un registro con esos datos", error.meta, 409);
    }

    if (error.code === "P2025") {
      return errorResponse(res, "Registro no encontrado", undefined, 404);
    }

    return errorResponse(res, "Error de base de datos", { code: error.code }, 400);
  }

  logger.error("Error no controlado", {
    message: error instanceof Error ? error.message : "unknown",
    stack: error instanceof Error ? error.stack : undefined
  });

  return errorResponse(res, "Error interno del servidor", undefined, 500);
}
