import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { catalogService } from "./catalog.service";

export const catalogController = {
  search: asyncHandler(async (req, res) => successResponse(res, "Busqueda global", await catalogService.search(String(req.query.q ?? ""), Number(req.query.limit ?? 12)))),
  featured: asyncHandler(async (req, res) => successResponse(res, "Catalogo destacado", await catalogService.featured(Number(req.query.limit ?? 12)))),
  trending: asyncHandler(async (req, res) => successResponse(res, "Catalogo en tendencia", await catalogService.trending(Number(req.query.limit ?? 12))))
};
