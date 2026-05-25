import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware";
import { publicRequestAuth } from "../requests/requests.routes";
import { requestsController } from "../requests/requests.controller";
import { createContactRequestSchema } from "../requests/requests.schemas";

export const contactRequestsRoutes = Router();

contactRequestsRoutes.post(
  "/",
  publicRequestAuth,
  validate({ body: createContactRequestSchema }),
  requestsController.createContact
);
