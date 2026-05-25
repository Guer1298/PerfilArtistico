import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware";
import { publicRequestAuth } from "../requests/requests.routes";
import { requestsController } from "../requests/requests.controller";
import { createBookingRequestSchema } from "../requests/requests.schemas";

export const bookingRequestsRoutes = Router();

bookingRequestsRoutes.post(
  "/",
  publicRequestAuth,
  validate({ body: createBookingRequestSchema }),
  requestsController.createBooking
);
