import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware";
import { homeController } from "./home.controller";
import { homeQuerySchema } from "./home.schemas";

export const homeRoutes = Router();

homeRoutes.get("/", validate({ query: homeQuerySchema }), homeController.get);
