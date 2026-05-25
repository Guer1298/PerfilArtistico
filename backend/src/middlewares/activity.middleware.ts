import type { NextFunction, Request, Response } from "express";
import { prisma } from "../prisma/client";
import { logger } from "../utils/logger";

export function activityMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  res.on("finish", () => {
    if (req.method === "GET" || req.path.includes("/health") || res.statusCode >= 400) {
      return;
    }

    prisma.activityLog
      .create({
        data: {
          userId: req.user?.id,
          action: `${req.method} ${req.originalUrl}`,
          entityType: "http_request",
          ip: req.ip,
          userAgent: req.headers["user-agent"]?.toString(),
          metadata: {
            statusCode: res.statusCode
          }
        }
      })
      .catch((error: unknown) => {
        logger.warn("No se pudo registrar ActivityLog", {
          error: error instanceof Error ? error.message : "unknown"
        });
      });
  });

  next();
}
