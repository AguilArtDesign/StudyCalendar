import { CalendarDate, Time } from "@internationalized/date";
import type { Task, TaskDateSelection, TaskPriority, TaskStatus } from "../types/task";

const DEFAULT_COLOR = "#4F46E5";

export const EMPTY_SELECTION = "none";

export const priorityOptions: Array<{
  id: TaskPriority | typeof EMPTY_SELECTION;
  label: string;
}> = [
  { id: EMPTY_SELECTION, label: "Sin prioridad" },
  { id: "LOW", label: "Baja" },
  { id: "MEDIUM", label: "Media" },
  { id: "HIGH", label: "Alta" },
];

export const reminderOptions = [
  { value: 0, label: "A la hora de la tarea" },
  { value: 15, label: "15 minutos antes" },
  { value: 30, label: "30 minutos antes" },
  { value: 60, label: "1 hora antes" },
  { value: 1_440, label: "1 día antes" },
] as const;

export interface TaskFormState {
  title: string;
  description: string;
  subjectId: string | null;
  startDate: CalendarDate;
  startTime: Time;
  endDate: CalendarDate;
  endTime: Time;
  allDay: boolean;
  usesCustomColor: boolean;
  color: string;
  status: TaskStatus;
  priority: TaskPriority | null;
  reminderMinutes: number[];
}

function calendarDateFrom(date: Date) {
  return new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

function timeFrom(date: Date) {
  return new Time(date.getHours(), date.getMinutes());
}

export function dateTimeToIso(date: CalendarDate, time: Time) {
  return new Date(date.year, date.month - 1, date.day, time.hour, time.minute, 0, 0).toISOString();
}

export function createTaskFormState(
  task: Task | null,
  initialSelection: TaskDateSelection | null,
): TaskFormState {
  if (task) {
    const start = new Date(task.startDate);
    const storedEnd = new Date(task.endDate);
    const visibleEnd = task.allDay ? new Date(storedEnd.getTime() - 1) : storedEnd;

    return {
      title: task.title,
      description: task.description ?? "",
      subjectId: task.subjectId,
      startDate: calendarDateFrom(start),
      startTime: timeFrom(start),
      endDate: calendarDateFrom(visibleEnd),
      endTime: timeFrom(storedEnd),
      allDay: task.allDay,
      usesCustomColor: task.color !== null,
      color: task.color ?? task.subject?.color ?? DEFAULT_COLOR,
      status: task.status,
      priority: task.priority,
      reminderMinutes: task.reminders.map((reminder) => reminder.minutesBefore),
    };
  }

  const start = initialSelection ? new Date(initialSelection.startDate) : new Date();
  if (!initialSelection) {
    start.setSeconds(0, 0);
    start.setMinutes(Math.ceil(start.getMinutes() / 30) * 30);
  }

  const storedEnd = initialSelection
    ? new Date(initialSelection.endDate)
    : new Date(start.getTime() + 60 * 60 * 1_000);
  const visibleEnd = initialSelection?.allDay
    ? new Date(storedEnd.getTime() - 1)
    : storedEnd;

  return {
    title: "",
    description: "",
    subjectId: null,
    startDate: calendarDateFrom(start),
    startTime: timeFrom(start),
    endDate: calendarDateFrom(visibleEnd),
    endTime: timeFrom(storedEnd),
    allDay: initialSelection?.allDay ?? false,
    usesCustomColor: false,
    color: DEFAULT_COLOR,
    status: "PENDING",
    priority: null,
    reminderMinutes: [],
  };
}
