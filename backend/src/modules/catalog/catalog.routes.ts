import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware";
import { catalogController } from "./catalog.controller";
import { catalogQuerySchema } from "./catalog.schemas";

export const catalogRoutes = Router();

catalogRoutes.get("/search", validate({ query: catalogQuerySchema }), catalogController.search);
catalogRoutes.get("/featured", validate({ query: catalogQuerySchema }), catalogController.featured);
catalogRoutes.get("/trending", validate({ query: catalogQuerySchema }), catalogController.trending);
