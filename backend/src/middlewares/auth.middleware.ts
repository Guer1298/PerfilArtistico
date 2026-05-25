import type { NextFunction, Request, Response } from "express";
import { prisma } from "../prisma/client";
import { AppError } from "../utils/AppError";
import { verifyJwt } from "../utils/jwt";

function getBearerToken(req: Request) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return null;
  }

  return header.slice("Bearer ".length);
}

export async function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const token = getBearerToken(req);
    if (!token) {
      throw new AppError("Autenticacion requerida", 401);
    }

    const payload = verifyJwt(token);
    const user = await prisma.user.findFirst({
      where: {
        id: payload.sub,
        deletedAt: null
      },
      include: {
        artistProfile: {
          select: {
            id: true
          }
        }
      }
    });

    if (!user || user.status !== "ACTIVE") {
      throw new AppError("Usuario no autorizado", 401);
    }

    req.user = {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      status: user.status,
      artistProfileId: user.artistProfile?.id ?? null
    };

    next();
  } catch (error) {
    next(error);
  }
}

export async function optionalAuthMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  const token = getBearerToken(req);
  if (!token) {
    next();
    return;
  }

  try {
    const payload = verifyJwt(token);
    const user = await prisma.user.findFirst({
      where: {
        id: payload.sub,
        deletedAt: null,
        status: "ACTIVE"
      },
      include: {
        artistProfile: {
          select: { id: true }
        }
      }
    });

    if (user) {
      req.user = {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        status: user.status,
        artistProfileId: user.artistProfile?.id ?? null
      };
    }

    next();
  } catch {
    next();
  }
}
