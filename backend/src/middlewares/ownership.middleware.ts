import type { NextFunction, Request, Response } from "express";
import { prisma } from "../prisma/client";
import type { AuthUser } from "../shared/types";
import { AppError } from "../utils/AppError";

export async function canManageArtistProfile(
  user: AuthUser | undefined,
  artistProfileId: string
) {
  if (!user) {
    return false;
  }

  if (user.role === "PLATFORM_ADMIN") {
    return true;
  }

  if (user.role === "ARTIST") {
    const artist = await prisma.artistProfile.findFirst({
      where: {
        id: artistProfileId,
        ownerId: user.id,
        deletedAt: null
      },
      select: { id: true }
    });

    return Boolean(artist);
  }

  if (user.role === "MANAGER") {
    const assignment = await prisma.managerArtist.findFirst({
      where: {
        managerId: user.id,
        artistProfileId,
        deletedAt: null
      },
      select: { id: true }
    });

    return Boolean(assignment);
  }

  return false;
}

export function requireArtistOwnership(paramName = "artistId") {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const artistProfileId = req.params[paramName] ?? req.body.artistProfileId;

      if (!artistProfileId) {
        throw new AppError("artistProfileId es requerido", 400);
      }

      const allowed = await canManageArtistProfile(req.user, artistProfileId);
      if (!allowed) {
        throw new AppError("No puedes gestionar este perfil artistico", 403);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
