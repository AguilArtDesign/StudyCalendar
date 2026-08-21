import { Router } from "express";
import { index, markAllRead, markRead } from "../controllers/notification.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateParams } from "../middleware/validate.js";
import { notificationIdParamsSchema } from "../validators/notification.validators.js";

export const notificationRoutes = Router();

notificationRoutes.use(authenticate);
notificationRoutes.get("/", index);
notificationRoutes.patch("/read-all", markAllRead);
notificationRoutes.patch("/:id/read", validateParams(notificationIdParamsSchema), markRead);
