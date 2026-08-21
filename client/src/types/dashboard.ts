import type { TaskPriority, TaskStatus, TaskSubject } from "./task";

export interface DashboardCounts {
  pending: number;
  completed: number;
  today: number;
  subjects: number;
}

export interface DashboardTask {
  id: string;
  subjectId: string | null;
  title: string;
  startDate: string;
  endDate: string;
  allDay: boolean;
  color: string | null;
  status: TaskStatus;
  priority: TaskPriority | null;
  subject: TaskSubject | null;
}

export interface DashboardSummary {
  counts: DashboardCounts;
  upcoming: DashboardTask[];
}
