import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { socialLinksController } from "./social-links.controller";
import { createSocialLinkSchema, socialLinkArtistParamsSchema, socialLinkParamsSchema, updateSocialLinkSchema } from "./social-links.schemas";

export const artistSocialLinksRoutes = Router();
export const socialLinksRoutes = Router();

artistSocialLinksRoutes.get("/:artistId/social-links", validate({ params: socialLinkArtistParamsSchema }), socialLinksController.listByArtist);
artistSocialLinksRoutes.post("/:artistId/social-links", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: socialLinkArtistParamsSchema, body: createSocialLinkSchema }), socialLinksController.create);
socialLinksRoutes.patch("/:id", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: socialLinkParamsSchema, body: updateSocialLinkSchema }), socialLinksController.update);
socialLinksRoutes.delete("/:id", authMiddleware, requireRole("ARTIST", "MANAGER", "PLATFORM_ADMIN"), validate({ params: socialLinkParamsSchema }), socialLinksController.remove);
