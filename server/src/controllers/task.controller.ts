import type { RequestHandler } from "express";
import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
} from "../services/task.service.js";
import {
  type CreateTaskInput,
  type TaskIdParams,
  type TaskRangeQuery,
  type UpdateTaskInput,
} from "../validators/task.validators.js";
import { authenticatedUserId } from "../utils/authenticated-user.js";

export const index: RequestHandler<Record<string, never>, unknown, unknown, TaskRangeQuery> = async (request, response) => {
  const tasks = await listTasks(authenticatedUserId(request), request.query);
  response.json({ success: true, data: { tasks } });
};

export const show: RequestHandler<TaskIdParams> = async (request, response) => {
  const task = await getTask(authenticatedUserId(request), request.params.id);
  response.json({ success: true, data: { task } });
};

export const store: RequestHandler<Record<string, never>, unknown, CreateTaskInput> = async (
  request,
  response,
) => {
  const task = await createTask(authenticatedUserId(request), request.body);
  response.status(201).json({ success: true, data: { task } });
};

export const update: RequestHandler<TaskIdParams, unknown, UpdateTaskInput> = async (
  request,
  response,
) => {
  const task = await updateTask(authenticatedUserId(request), request.params.id, request.body);
  response.json({ success: true, data: { task } });
};

export const destroy: RequestHandler<TaskIdParams> = async (request, response) => {
  const result = await deleteTask(authenticatedUserId(request), request.params.id);
  response.json({ success: true, data: result });
};
