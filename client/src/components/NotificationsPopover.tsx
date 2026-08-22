import { ArrowRight, ArrowRotateRight, Bell, CircleCheck } from "@gravity-ui/icons";
import { Badge, Button, Popover, Spinner, toast, Typography } from "@heroui/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../hooks/useNotifications";
import type { AppNotification } from "../types/notification";

function notificationTime(createdAt: string) {
  return new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(createdAt));
}

function taskCalendarUrl(notification: AppNotification) {
  if (!notification.task) return null;
  const start = new Date(notification.task.startDate);
  const date = [
    start.getFullYear(),
    String(start.getMonth() + 1).padStart(2, "0"),
    String(start.getDate()).padStart(2, "0"),
  ].join("-");
  return `/calendar?date=${date}&task=${notification.task.id}`;
}

export function NotificationsPopover() {
  const navigate = useNavigate();
  const { notifications, unreadCount, isLoading, error, refresh, markRead, markAllRead } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    setActionError(null);
    if (open) void refresh();
  };

  const openNotification = async (notification: AppNotification) => {
    setActionError(null);
    try {
      await markRead(notification.id);
      const url = taskCalendarUrl(notification);
      if (url) {
        setIsOpen(false);
        navigate(url);
      }
    } catch {
      setActionError("No pudimos actualizar la notificación");
    }
  };

  const handleMarkAll = async () => {
    setIsMarkingAll(true);
    setActionError(null);
    try {
      await markAllRead();
      toast.success("Notificaciones leídas", {
        description: "Todos tus avisos quedaron marcados como revisados.",
      });
    } catch {
      setActionError("No pudimos marcar todas como leídas");
    } finally {
      setIsMarkingAll(false);
    }
  };

  return (
    <Badge.Anchor className="notifications-anchor">
      <Popover isOpen={isOpen} onOpenChange={handleOpenChange}>
        <Popover.Trigger<"button">
          render={(props) => (
            <button
              {...props}
              type="button"
              className="button button--icon-only button--md button--ghost app-header__icon-button"
              aria-label={unreadCount > 0 ? `Notificaciones, ${unreadCount} sin leer` : "Notificaciones"}
            >
              <Bell width={19} height={19} />
            </button>
          )}
        />
        <Popover.Content className="notifications-popover" placement="bottom end">
          <Popover.Dialog>
            <div className="notifications-popover__header">
              <div>
                <Popover.Heading>Notificaciones</Popover.Heading>
                <Typography color="muted" type="body-xs">
                  {unreadCount > 0 ? `${unreadCount} sin leer` : "Estás al día"}
                </Typography>
              </div>
              {unreadCount > 0 ? (
                <Button size="sm" variant="ghost" isPending={isMarkingAll} onPress={() => void handleMarkAll()}>
                  <CircleCheck width={16} height={16} /> Marcar todas
                </Button>
              ) : null}
            </div>

            {actionError ? <Typography className="notifications-popover__error" type="body-xs">{actionError}</Typography> : null}

            {isLoading ? (
              <div className="notifications-popover__state" role="status">
                <Spinner size="sm" />
                <Typography color="muted" type="body-sm">Cargando notificaciones…</Typography>
              </div>
            ) : null}

            {!isLoading && error ? (
              <div className="notifications-popover__state">
                <Typography color="muted" type="body-sm">{error}</Typography>
                <Button size="sm" variant="ghost" onPress={() => void refresh()}>
                  <ArrowRotateRight width={16} height={16} /> Reintentar
                </Button>
              </div>
            ) : null}

            {!isLoading && !error && notifications.length === 0 ? (
              <div className="notifications-popover__state">
                <span className="notifications-popover__empty-icon" aria-hidden="true"><Bell width={21} height={21} /></span>
                <Typography weight="semibold" type="body-sm">Aún no hay notificaciones</Typography>
                <Typography color="muted" type="body-xs">Tus recordatorios aparecerán aquí.</Typography>
              </div>
            ) : null}

            {!isLoading && !error && notifications.length > 0 ? (
              <div className="notifications-list" aria-label="Lista de notificaciones">
                {notifications.map((notification) => (
                  <Button
                    key={notification.id}
                    className={`notification-item ${notification.isRead ? "notification-item--read" : ""}`}
                    variant="ghost"
                    onPress={() => void openNotification(notification)}
                  >
                    <span className="notification-item__indicator" aria-hidden="true" />
                    <span className="notification-item__content">
                      <Typography {...(!notification.isRead ? { weight: "semibold" as const } : {})} type="body-sm">
                        {notification.title}
                      </Typography>
                      <Typography color="muted" type="body-xs">{notification.message}</Typography>
                      <Typography color="muted" type="body-xs">{notificationTime(notification.createdAt)}</Typography>
                    </span>
                    {notification.task ? <ArrowRight width={16} height={16} aria-hidden="true" /> : null}
                  </Button>
                ))}
              </div>
            ) : null}
          </Popover.Dialog>
        </Popover.Content>
      </Popover>
      {unreadCount > 0 ? <Badge color="danger" size="sm">{unreadCount > 99 ? "99+" : unreadCount}</Badge> : null}
    </Badge.Anchor>
  );
}
