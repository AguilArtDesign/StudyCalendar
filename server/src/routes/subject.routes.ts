import { Router } from "express";
import { destroy, index, store, update } from "../controllers/subject.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateBody, validateParams } from "../middleware/validate.js";
import {
  createSubjectSchema,
  subjectIdParamsSchema,
  updateSubjectSchema,
} from "../validators/subject.validators.js";

export const subjectRoutes = Router();

subjectRoutes.use(authenticate);
subjectRoutes.get("/", index);
subjectRoutes.post("/", validateBody(createSubjectSchema), store);
subjectRoutes.patch("/:id", validateParams(subjectIdParamsSchema), validateBody(updateSubjectSchema), update);
subjectRoutes.delete("/:id", validateParams(subjectIdParamsSchema), destroy);
