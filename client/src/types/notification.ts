export type NotificationType = "REMINDER" | "SYSTEM";

export interface NotificationTask {
  id: string;
  title: string;
  startDate: string;
}

export interface AppNotification {
  id: string;
  taskId: string | null;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  task: NotificationTask | null;
}

export interface NotificationFeed {
  notifications: AppNotification[];
  unreadCount: number;
}
