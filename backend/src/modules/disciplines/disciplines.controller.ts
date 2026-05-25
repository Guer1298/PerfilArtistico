import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { disciplinesService } from "./disciplines.service";

export const disciplinesController = {
  list: asyncHandler(async (_req, res) => {
    const data = await disciplinesService.list();
    return successResponse(res, "Disciplinas encontradas", data);
  }),

  create: asyncHandler(async (req, res) => {
    const data = await disciplinesService.create(req.body);
    return successResponse(res, "Disciplina creada", data, 201);
  }),

  update: asyncHandler(async (req, res) => {
    const data = await disciplinesService.update(req.params.id, req.body);
    return successResponse(res, "Disciplina actualizada", data);
  }),

  remove: asyncHandler(async (req, res) => {
    const data = await disciplinesService.remove(req.params.id);
    return successResponse(res, "Disciplina archivada", data);
  })
};
