import type { RequestHandler } from "express";
import {
  createSubject,
  deleteSubject,
  listSubjects,
  updateSubject,
} from "../services/subject.service.js";
import { authenticatedUserId } from "../utils/authenticated-user.js";
import type {
  CreateSubjectInput,
  SubjectIdParams,
  UpdateSubjectInput,
} from "../validators/subject.validators.js";

export const index: RequestHandler = async (request, response) => {
  const subjects = await listSubjects(authenticatedUserId(request));
  response.json({ success: true, data: { subjects } });
};

export const store: RequestHandler<Record<string, never>, unknown, CreateSubjectInput> = async (
  request,
  response,
) => {
  const subject = await createSubject(authenticatedUserId(request), request.body);
  response.status(201).json({ success: true, data: { subject } });
};

export const update: RequestHandler<SubjectIdParams, unknown, UpdateSubjectInput> = async (
  request,
  response,
) => {
  const subject = await updateSubject(authenticatedUserId(request), request.params.id, request.body);
  response.json({ success: true, data: { subject } });
};

export const destroy: RequestHandler<SubjectIdParams> = async (request, response) => {
  const result = await deleteSubject(authenticatedUserId(request), request.params.id);
  response.json({ success: true, data: result });
};
