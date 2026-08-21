import type { RequestHandler } from "express";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notification.service.js";
import { authenticatedUserId } from "../utils/authenticated-user.js";
import type { NotificationIdParams } from "../validators/notification.validators.js";

export const index: RequestHandler = async (request, response) => {
  const result = await listNotifications(authenticatedUserId(request));
  response.json({ success: true, data: result });
};

export const markRead: RequestHandler<NotificationIdParams> = async (request, response) => {
  const notification = await markNotificationRead(
    authenticatedUserId(request),
    request.params.id,
  );
  response.json({ success: true, data: { notification } });
};

export const markAllRead: RequestHandler = async (request, response) => {
  const result = await markAllNotificationsRead(authenticatedUserId(request));
  response.json({ success: true, data: result });
};
