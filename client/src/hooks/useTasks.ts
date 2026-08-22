import { useCallback, useEffect, useRef, useState } from "react";
import * as taskService from "../services/task.service";
import type { Task, TaskInput, TaskRange } from "../types/task";
import { requestErrorMessage } from "../utils/request-error";
import { TASKS_CHANGED_EVENT } from "../utils/task-events";

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const activeRange = useRef<TaskRange | null>(null);
  const requestSequence = useRef(0);

  const loadRange = useCallback(async (range: TaskRange) => {
    activeRange.current = range;
    const requestId = ++requestSequence.current;
    setIsLoading(true);
    setError(null);

    try {
      const loadedTasks = await taskService.getTasks(range);
      if (requestId === requestSequence.current) setTasks(loadedTasks);
    } catch (requestError: unknown) {
      if (requestId === requestSequence.current) {
        setError(requestErrorMessage(requestError, "No pudimos cargar las tareas del calendario"));
      }
    } finally {
      if (requestId === requestSequence.current) {
        setIsLoading(false);
        setHasLoaded(true);
      }
    }
  }, []);

  const reload = useCallback(async () => {
    if (activeRange.current) await loadRange(activeRange.current);
  }, [loadRange]);

  const createTask = async (input: TaskInput) => {
    const task = await taskService.createTask(input);
    await reload();
    return task;
  };

  const updateTask = async (id: string, input: Partial<TaskInput>) => {
    const task = await taskService.updateTask(id, input);
    await reload();
    return task;
  };

  const updateTaskOptimistically = async (id: string, input: Partial<TaskInput>) => {
    const previousTask = tasks.find((task) => task.id === id);
    if (!previousTask) throw new Error("La tarea ya no está disponible");

    const optimisticTask: Task = {
      ...previousTask,
      ...input,
      updatedAt: new Date().toISOString(),
    };
    setTasks((current) => current.map((task) => task.id === id ? optimisticTask : task));

    try {
      const savedTask = await taskService.updateTask(id, input);
      const range = activeRange.current;
      const remainsVisible = !range || (
        new Date(savedTask.startDate).getTime() < new Date(range.end).getTime()
        && new Date(savedTask.endDate).getTime() > new Date(range.start).getTime()
      );

      setTasks((current) => remainsVisible
        ? current.map((task) => task.id === id ? savedTask : task)
        : current.filter((task) => task.id !== id));
      return savedTask;
    } catch (requestError: unknown) {
      setTasks((current) => current.map((task) => task.id === id ? previousTask : task));
      throw requestError;
    }
  };

  const deleteTask = async (id: string) => {
    await taskService.deleteTask(id);
    setTasks((current) => current.filter((task) => task.id !== id));
  };

  useEffect(() => {
    const refreshTasks = () => void reload();
    window.addEventListener(TASKS_CHANGED_EVENT, refreshTasks);
    return () => window.removeEventListener(TASKS_CHANGED_EVENT, refreshTasks);
  }, [reload]);

  return {
    tasks,
    isLoading,
    hasLoaded,
    error,
    loadRange,
    reload,
    createTask,
    updateTask,
    updateTaskOptimistically,
    deleteTask,
  };
}
