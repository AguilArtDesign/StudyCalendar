import { Router } from "express";
import { destroy, index, show, store, update } from "../controllers/task.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateBody, validateParams, validateQuery } from "../middleware/validate.js";
import {
  createTaskSchema,
  taskIdParamsSchema,
  taskRangeQuerySchema,
  updateTaskSchema,
} from "../validators/task.validators.js";

export const taskRoutes = Router();

taskRoutes.use(authenticate);
taskRoutes.get("/", validateQuery(taskRangeQuerySchema, "Revisa el rango solicitado"), index);
taskRoutes.get("/:id", validateParams(taskIdParamsSchema), show);
taskRoutes.post("/", validateBody(createTaskSchema), store);
taskRoutes.patch("/:id", validateParams(taskIdParamsSchema), validateBody(updateTaskSchema), update);
taskRoutes.delete("/:id", validateParams(taskIdParamsSchema), destroy);
