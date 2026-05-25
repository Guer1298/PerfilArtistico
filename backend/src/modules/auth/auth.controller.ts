import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { authService } from "./auth.service";

export const authController = {
  register: asyncHandler(async (req, res) => {
    const result = await authService.register(req.body);
    return successResponse(res, "Registro creado correctamente", result, 201);
  }),

  login: asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);
    return successResponse(res, "Sesion iniciada correctamente", result);
  }),

  me: asyncHandler(async (req, res) => {
    const user = await authService.me(req.user!.id);
    return successResponse(res, "Usuario autenticado", user);
  }),

  logout: asyncHandler(async (_req, res) => {
    return successResponse(res, "Sesion cerrada correctamente", null);
  }),

  changePassword: asyncHandler(async (req, res) => {
    const user = await authService.changePassword(req.user!.id, req.body);
    return successResponse(res, "Contrasena actualizada", user);
  })
};
