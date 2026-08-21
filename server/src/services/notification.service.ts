import { prisma } from "../config/database.js";
import { AppError } from "../utils/app-error.js";
import { sendTaskReminderEmail } from "./mail.service.js";

const notificationSelect = {
  id: true,
  taskId: true,
  type: true,
  title: true,
  message: true,
  isRead: true,
  readAt: true,
  createdAt: true,
  task: {
    select: {
      id: true,
      title: true,
      startDate: true,
    },
  },
} as const;

export function reminderMessage(title: string, minutesBefore: number) {
  if (minutesBefore === 0) return `Es hora de comenzar: ${title}.`;
  if (minutesBefore === 1_440) return `${title} comienza en un día.`;
  if (minutesBefore === 60) return `${title} comienza en una hora.`;
  return `${title} comienza en ${minutesBefore} minutos.`;
}

export async function materializeDueNotifications(userId?: string) {
  const dueReminders = await prisma.reminder.findMany({
    where: {
      ...(userId ? { userId } : {}),
      sentAt: null,
      remindAt: { lte: new Date() },
      task: { status: "PENDING" },
    },
    orderBy: { remindAt: "asc" },
    take: 50,
    select: {
      id: true,
      userId: true,
      taskId: true,
      minutesBefore: true,
      task: { select: { title: true } },
    },
  });

  for (const reminder of dueReminders) {
    await prisma.$transaction(async (transaction) => {
      const claimed = await transaction.reminder.updateMany({
        where: { id: reminder.id, userId: reminder.userId, sentAt: null },
        data: { sentAt: new Date() },
      });

      if (claimed.count === 0) return;

      await transaction.notification.create({
        data: {
          userId: reminder.userId,
          taskId: reminder.taskId,
          reminderId: reminder.id,
          type: "REMINDER",
          title: `Recordatorio: ${reminder.task.title}`.slice(0, 200),
          message: reminderMessage(reminder.task.title, reminder.minutesBefore),
        },
      });
    });
  }
}

export async function deliverDueReminderEmails() {
  const now = new Date();
  const staleClaim = new Date(now.getTime() - 10 * 60 * 1_000);
  const dueReminders = await prisma.reminder.findMany({
    where: {
      emailSentAt: null,
      remindAt: { lte: now },
      OR: [{ emailProcessingAt: null }, { emailProcessingAt: { lte: staleClaim } }],
      task: { status: "PENDING" },
      user: { emailVerified: true },
    },
    orderBy: { remindAt: "asc" },
    take: 50,
    select: {
      id: true,
      userId: true,
      minutesBefore: true,
      user: { select: { email: true, firstName: true } },
      task: { select: { title: true, startDate: true } },
    },
  });

  for (const reminder of dueReminders) {
    const claimed = await prisma.reminder.updateMany({
      where: {
        id: reminder.id,
        userId: reminder.userId,
        emailSentAt: null,
        OR: [{ emailProcessingAt: null }, { emailProcessingAt: { lte: staleClaim } }],
      },
      data: { emailProcessingAt: now },
    });

    if (claimed.count === 0) continue;

    try {
      await sendTaskReminderEmail({
        to: reminder.user.email,
        firstName: reminder.user.firstName,
        taskTitle: reminder.task.title,
        taskStartDate: reminder.task.startDate,
        message: reminderMessage(reminder.task.title, reminder.minutesBefore),
      });
      await prisma.reminder.update({
        where: { id: reminder.id },
        data: { emailSentAt: new Date(), emailProcessingAt: null },
      });
    } catch (error: unknown) {
      await prisma.reminder.updateMany({
        where: { id: reminder.id, emailSentAt: null },
        data: { emailProcessingAt: null },
      });
      process.stderr.write(`No se pudo enviar el recordatorio ${reminder.id}: ${error instanceof Error ? error.message : "error desconocido"}\n`);
    }
  }

  return dueReminders.length;
}

export async function processDueReminders() {
  await materializeDueNotifications();
  await deliverDueReminderEmails();
}

export async function listNotifications(userId: string) {
  await materializeDueNotifications(userId);

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: notificationSelect,
    }),
    prisma.notification.count({ where: { userId, isRead: false } }),
  ]);

  return { notifications, unreadCount };
}

export async function markNotificationRead(userId: string, notificationId: string) {
  const notification = await prisma.notification.findFirst({
    where: { id: notificationId, userId },
    select: { id: true },
  });

  if (!notification) throw new AppError("Notificacion no encontrada", 404);

  return prisma.notification.update({
    where: { id: notification.id },
    data: { isRead: true, readAt: new Date() },
    select: notificationSelect,
  });
}

export async function markAllNotificationsRead(userId: string) {
  const readAt = new Date();
  const result = await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true, readAt },
  });

  return { updated: result.count, readAt };
}
