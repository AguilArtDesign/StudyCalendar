export type TaskStatus = "PENDING" | "COMPLETED";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export interface TaskSubject {
  id: string;
  name: string;
  color: string;
}

export interface TaskReminder {
  id: string;
  minutesBefore: number;
  remindAt: string;
}

export interface Task {
  id: string;
  subjectId: string | null;
  title: string;
  description: string | null;
  startDate: string;
  endDate: string;
  allDay: boolean;
  color: string | null;
  status: TaskStatus;
  priority: TaskPriority | null;
  createdAt: string;
  updatedAt: string;
  subject: TaskSubject | null;
  reminders: TaskReminder[];
}

export interface TaskInput {
  subjectId: string | null;
  title: string;
  description: string | null;
  startDate: string;
  endDate: string;
  allDay: boolean;
  color: string | null;
  status: TaskStatus;
  priority: TaskPriority | null;
  reminderMinutes: number[];
}

export interface TaskRange {
  start: string;
  end: string;
}

export interface TaskDateSelection {
  startDate: string;
  endDate: string;
  allDay: boolean;
}
