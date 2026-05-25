import type { Request, Response } from "express";
import { errorResponse } from "../utils/response";

export function notFoundMiddleware(req: Request, res: Response) {
  return errorResponse(res, `Ruta no encontrada: ${req.method} ${req.originalUrl}`, undefined, 404);
}
