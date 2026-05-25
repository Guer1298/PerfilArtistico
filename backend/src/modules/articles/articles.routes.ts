import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { requireRole } from "../../middlewares/role.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { articlesController } from "./articles.controller";
import { articleIdParamsSchema, articleSlugParamsSchema, createArticleSchema, listArticlesQuerySchema, updateArticleSchema } from "./articles.schemas";

export const articlesRoutes = Router();
export const adminArticlesRoutes = Router();

articlesRoutes.get("/", validate({ query: listArticlesQuerySchema }), articlesController.listPublic);
articlesRoutes.get("/:slug", validate({ params: articleSlugParamsSchema }), articlesController.getBySlug);

adminArticlesRoutes.get("/articles", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ query: listArticlesQuerySchema }), articlesController.listAdmin);
adminArticlesRoutes.post("/articles", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ body: createArticleSchema }), articlesController.create);
adminArticlesRoutes.patch("/articles/:id", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ params: articleIdParamsSchema, body: updateArticleSchema }), articlesController.update);
adminArticlesRoutes.delete("/articles/:id", authMiddleware, requireRole("PLATFORM_ADMIN"), validate({ params: articleIdParamsSchema }), articlesController.remove);
