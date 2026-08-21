import { apiRequest } from "./api";
import type { AppNotification, NotificationFeed } from "../types/notification";

export function getNotifications(): Promise<NotificationFeed> {
  return apiRequest<NotificationFeed>("/notifications");
}

export async function markNotificationRead(id: string): Promise<AppNotification> {
  const result = await apiRequest<{ notification: AppNotification }>(`/notifications/${id}/read`, {
    method: "PATCH",
  });
  return result.notification;
}

export function markAllNotificationsRead(): Promise<{ updated: number; readAt: string }> {
  return apiRequest<{ updated: number; readAt: string }>("/notifications/read-all", {
    method: "PATCH",
  });
}
