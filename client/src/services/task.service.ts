import { apiRequest } from "./api";
import type { Task, TaskInput, TaskRange } from "../types/task";

export async function getTasks(range: TaskRange): Promise<Task[]> {
  const query = new URLSearchParams({ start: range.start, end: range.end });
  const result = await apiRequest<{ tasks: Task[] }>(`/tasks?${query.toString()}`);
  return result.tasks;
}

export async function getTask(id: string): Promise<Task> {
  const result = await apiRequest<{ task: Task }>(`/tasks/${id}`);
  return result.task;
}

export async function createTask(input: TaskInput): Promise<Task> {
  const result = await apiRequest<{ task: Task }>("/tasks", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return result.task;
}

export async function updateTask(id: string, input: Partial<TaskInput>): Promise<Task> {
  const result = await apiRequest<{ task: Task }>(`/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return result.task;
}

export function deleteTask(id: string): Promise<{ id: string }> {
  return apiRequest<{ id: string }>(`/tasks/${id}`, { method: "DELETE" });
}
