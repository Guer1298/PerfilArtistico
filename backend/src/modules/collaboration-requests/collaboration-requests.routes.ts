import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware";
import { publicRequestAuth } from "../requests/requests.routes";
import { requestsController } from "../requests/requests.controller";
import { createCollaborationRequestSchema } from "../requests/requests.schemas";

export const collaborationRequestsRoutes = Router();

collaborationRequestsRoutes.post(
  "/",
  publicRequestAuth,
  validate({ body: createCollaborationRequestSchema }),
  requestsController.createCollaboration
);
