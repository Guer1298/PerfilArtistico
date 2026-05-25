import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import type { ListArticlesQuery } from "./articles.schemas";
import { articlesService } from "./articles.service";

export const articlesController = {
  listPublic: asyncHandler(async (req, res) => successResponse(res, "Articulos encontrados", await articlesService.listPublic(req.query as unknown as ListArticlesQuery))),
  listAdmin: asyncHandler(async (req, res) => successResponse(res, "Articulos administrables encontrados", await articlesService.listAdmin(req.query as unknown as ListArticlesQuery))),
  getBySlug: asyncHandler(async (req, res) => successResponse(res, "Articulo encontrado", await articlesService.getBySlug(req.params.slug))),
  create: asyncHandler(async (req, res) => successResponse(res, "Articulo creado", await articlesService.create(req.body, req.user!), 201)),
  update: asyncHandler(async (req, res) => successResponse(res, "Articulo actualizado", await articlesService.update(req.params.id, req.body))),
  remove: asyncHandler(async (req, res) => successResponse(res, "Articulo archivado", await articlesService.remove(req.params.id)))
};
