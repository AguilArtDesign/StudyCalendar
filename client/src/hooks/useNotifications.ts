import { useCallback, useEffect, useRef, useState } from "react";
import * as notificationService from "../services/notification.service";
import type { AppNotification } from "../types/notification";
import { requestErrorMessage } from "../utils/request-error";

export function useNotifications() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isRefreshing = useRef(false);

  const refresh = useCallback(async (silent = false) => {
    if (isRefreshing.current) return;
    isRefreshing.current = true;

    if (!silent) {
      setIsLoading(true);
      setError(null);
    }

    try {
      const feed = await notificationService.getNotifications();
      setNotifications(feed.notifications);
      setUnreadCount(feed.unreadCount);
      setError(null);
    } catch (requestError: unknown) {
      if (!silent) {
        setError(requestErrorMessage(requestError, "No pudimos cargar tus notificaciones"));
      }
    } finally {
      if (!silent) setIsLoading(false);
      isRefreshing.current = false;
    }
  }, []);

  useEffect(() => {
    void refresh();
    const refreshWhenVisible = () => {
      if (!document.hidden) void refresh(true);
    };
    const interval = window.setInterval(refreshWhenVisible, 60_000);
    document.addEventListener("visibilitychange", refreshWhenVisible);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [refresh]);

  const markRead = async (id: string) => {
    const current = notifications.find((notification) => notification.id === id);
    if (!current || current.isRead) return current;

    const updated = await notificationService.markNotificationRead(id);
    setNotifications((items) => items.map((item) => item.id === id ? updated : item));
    setUnreadCount((count) => Math.max(0, count - 1));
    return updated;
  };

  const markAllRead = async () => {
    const result = await notificationService.markAllNotificationsRead();
    setNotifications((items) => items.map((item) => item.isRead ? item : {
      ...item,
      isRead: true,
      readAt: result.readAt,
    }));
    setUnreadCount(0);
  };

  return { notifications, unreadCount, isLoading, error, refresh, markRead, markAllRead };
}
