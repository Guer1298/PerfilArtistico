import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import type { ListArtistsQuery } from "./artists.schemas";
import { artistsService } from "./artists.service";

export const artistsController = {
  listPublic: asyncHandler(async (req, res) => {
    const data = await artistsService.listPublic(req.query as unknown as ListArtistsQuery);
    return successResponse(res, "Artistas encontrados", data);
  }),

  listAdmin: asyncHandler(async (req, res) => {
    const data = await artistsService.listAdmin(req.query as unknown as ListArtistsQuery);
    return successResponse(res, "Artistas administrables encontrados", data);
  }),

  getPublicBySlug: asyncHandler(async (req, res) => {
    const data = await artistsService.getPublicBySlug(req.params.slug, req.user);
    return successResponse(res, "Perfil artistico encontrado", data);
  }),

  create: asyncHandler(async (req, res) => {
    const data = await artistsService.create(req.body, req.user!);
    return successResponse(res, "Perfil artistico creado", data, 201);
  }),

  update: asyncHandler(async (req, res) => {
    const data = await artistsService.update(req.params.id, req.body, req.user!);
    return successResponse(res, "Perfil artistico actualizado", data);
  }),

  updateStatus: asyncHandler(async (req, res) => {
    const data = await artistsService.updateStatus(req.params.id, req.body.status, req.user!);
    return successResponse(res, "Estado del perfil actualizado", data);
  }),

  updateVerify: asyncHandler(async (req, res) => {
    const data = await artistsService.updateVerify(req.params.id, req.body.value);
    return successResponse(res, "Verificacion de artista actualizada", data);
  }),

  updateFeature: asyncHandler(async (req, res) => {
    const data = await artistsService.updateFeature(req.params.id, req.body.value);
    return successResponse(res, "Destacado de artista actualizado", data);
  }),

  remove: asyncHandler(async (req, res) => {
    const data = await artistsService.softDelete(req.params.id, req.user!);
    return successResponse(res, "Perfil artistico archivado", data);
  })
};
