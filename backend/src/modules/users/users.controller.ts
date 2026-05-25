import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import type { ListUsersQuery } from "./users.schemas";
import { usersService } from "./users.service";

export const usersController = {
  list: asyncHandler(async (req, res) => {
    const data = await usersService.list(req.query as unknown as ListUsersQuery);
    return successResponse(res, "Usuarios encontrados", data);
  }),

  getById: asyncHandler(async (req, res) => {
    const data = await usersService.getById(req.params.id);
    return successResponse(res, "Usuario encontrado", data);
  }),

  update: asyncHandler(async (req, res) => {
    const data = await usersService.update(req.params.id, req.body);
    return successResponse(res, "Usuario actualizado", data);
  }),

  updateStatus: asyncHandler(async (req, res) => {
    const data = await usersService.updateStatus(req.params.id, req.body.status);
    return successResponse(res, "Estado de usuario actualizado", data);
  }),

  remove: asyncHandler(async (req, res) => {
    const data = await usersService.softDelete(req.params.id);
    return successResponse(res, "Usuario archivado", data);
  })
};
