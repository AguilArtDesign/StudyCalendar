import { prisma } from "../config/database.js";
import { AppError } from "../utils/app-error.js";
import type { CreateTaskInput, TaskRangeQuery, UpdateTaskInput } from "../validators/task.validators.js";

const taskSelect = {
  id: true,
  subjectId: true,
  title: true,
  description: true,
  startDate: true,
  endDate: true,
  allDay: true,
  color: true,
  status: true,
  priority: true,
  createdAt: true,
  updatedAt: true,
  subject: {
    select: {
      id: true,
      name: true,
      color: true,
    },
  },
  reminders: {
    orderBy: { minutesBefore: "asc" as const },
    select: {
      id: true,
      minutesBefore: true,
      remindAt: true,
    },
  },
} as const;

function reminderEntries(userId: string, startDate: Date, minutes: number[]) {
  return minutes.map((minutesBefore) => ({
    userId,
    minutesBefore,
    remindAt: new Date(startDate.getTime() - minutesBefore * 60_000),
  }));
}

export function listTasks(userId: string, range: TaskRangeQuery) {
  return prisma.task.findMany({
    where: {
      userId,
      startDate: { lt: new Date(range.end) },
      endDate: { gt: new Date(range.start) },
    },
    orderBy: [{ startDate: "asc" }, { createdAt: "asc" }],
    select: taskSelect,
  });
}

export async function getTask(userId: string, taskId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, userId },
    select: taskSelect,
  });

  if (!task) throw new AppError("Tarea no encontrada", 404);
  return task;
}

export async function createTask(userId: string, input: CreateTaskInput) {
  await ensureOwnedSubject(userId, input.subjectId);
  const startDate = new Date(input.startDate);

  return prisma.task.create({
    data: {
      userId,
      title: input.title,
      description: input.description,
      subjectId: input.subjectId,
      startDate,
      endDate: new Date(input.endDate),
      allDay: input.allDay,
      color: input.color,
      status: input.status,
      priority: input.priority,
      ...(input.reminderMinutes.length > 0 ? {
        reminders: { create: reminderEntries(userId, startDate, input.reminderMinutes) },
      } : {}),
    },
    select: taskSelect,
  });
}

export async function updateTask(userId: string, taskId: string, input: UpdateTaskInput) {
  const currentTask = await prisma.task.findFirst({
    where: { id: taskId, userId },
    select: {
      id: true,
      startDate: true,
      endDate: true,
      reminders: { select: { minutesBefore: true } },
    },
  });

  if (!currentTask) throw new AppError("Tarea no encontrada", 404);
  await ensureOwnedSubject(userId, input.subjectId);

  const startDate = input.startDate ? new Date(input.startDate) : currentTask.startDate;
  const endDate = input.endDate ? new Date(input.endDate) : currentTask.endDate;

  if (endDate.getTime() <= startDate.getTime()) {
    throw new AppError("La fecha de finalizacion debe ser posterior al inicio", 400);
  }

  const finalReminderMinutes = input.reminderMinutes
    ?? currentTask.reminders.map((reminder) => reminder.minutesBefore);
  const startDateChanged = startDate.getTime() !== currentTask.startDate.getTime();
  const currentReminderMinutes = currentTask.reminders
    .map((reminder) => reminder.minutesBefore)
    .sort((first, second) => first - second);
  const sortedFinalReminderMinutes = [...finalReminderMinutes].sort((first, second) => first - second);
  const reminderSelectionChanged = input.reminderMinutes !== undefined
    && (currentReminderMinutes.length !== sortedFinalReminderMinutes.length
      || currentReminderMinutes.some((minutes, index) => minutes !== sortedFinalReminderMinutes[index]));
  const newReminderMinutes = sortedFinalReminderMinutes.filter(
    (minutes) => !currentReminderMinutes.includes(minutes),
  );
  const reminderUpdate = startDateChanged
    ? {
        deleteMany: {},
        create: reminderEntries(userId, startDate, sortedFinalReminderMinutes),
      }
    : reminderSelectionChanged
      ? {
          deleteMany: sortedFinalReminderMinutes.length > 0
            ? { minutesBefore: { notIn: sortedFinalReminderMinutes } }
            : {},
          create: reminderEntries(userId, startDate, newReminderMinutes),
        }
      : null;

  return prisma.task.update({
    where: { id: taskId },
    data: {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description } : {}),
      ...(input.subjectId !== undefined ? { subjectId: input.subjectId } : {}),
      ...(input.startDate !== undefined ? { startDate } : {}),
      ...(input.endDate !== undefined ? { endDate } : {}),
      ...(input.allDay !== undefined ? { allDay: input.allDay } : {}),
      ...(input.color !== undefined ? { color: input.color } : {}),
      ...(input.status !== undefined ? { status: input.status } : {}),
      ...(input.priority !== undefined ? { priority: input.priority } : {}),
      ...(reminderUpdate ? { reminders: reminderUpdate } : {}),
    },
    select: taskSelect,
  });
}

export async function deleteTask(userId: string, taskId: string) {
  const result = await prisma.task.deleteMany({ where: { id: taskId, userId } });

  if (result.count === 0) throw new AppError("Tarea no encontrada", 404);
  return { id: taskId };
}

async function ensureOwnedSubject(userId: string, subjectId: string | null | undefined) {
  if (subjectId === null || subjectId === undefined) return;

  const subject = await prisma.subject.findFirst({
    where: { id: subjectId, userId },
    select: { id: true },
  });

  if (!subject) throw new AppError("La materia seleccionada no esta disponible", 400);
}
