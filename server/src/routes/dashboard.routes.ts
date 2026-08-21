import { Router } from "express";
import { summary } from "../controllers/dashboard.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateQuery } from "../middleware/validate.js";
import { dashboardQuerySchema } from "../validators/dashboard.validators.js";

export const dashboardRoutes = Router();

dashboardRoutes.use(authenticate);
dashboardRoutes.get(
  "/summary",
  validateQuery(dashboardQuerySchema, "Revisa el rango diario solicitado"),
  summary,
);
