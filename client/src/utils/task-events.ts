export const OPEN_TASK_FORM_EVENT = "study-organizer-open-task-form";
export const TASKS_CHANGED_EVENT = "study-organizer-tasks-changed";

export function openTaskForm() {
  window.dispatchEvent(new Event(OPEN_TASK_FORM_EVENT));
}

export function announceTasksChanged() {
  window.dispatchEvent(new Event(TASKS_CHANGED_EVENT));
}
