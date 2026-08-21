import { apiRequest } from "./api";
import type { Subject, SubjectInput } from "../types/subject";

export async function getSubjects(): Promise<Subject[]> {
  const result = await apiRequest<{ subjects: Subject[] }>("/subjects");
  return result.subjects;
}

export async function createSubject(input: SubjectInput): Promise<Subject> {
  const result = await apiRequest<{ subject: Subject }>("/subjects", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return result.subject;
}

export async function updateSubject(id: string, input: SubjectInput): Promise<Subject> {
  const result = await apiRequest<{ subject: Subject }>(`/subjects/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return result.subject;
}

export function deleteSubject(id: string): Promise<{ id: string }> {
  return apiRequest<{ id: string }>(`/subjects/${id}`, { method: "DELETE" });
}
