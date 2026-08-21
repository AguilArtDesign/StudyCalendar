import { useCallback, useEffect, useState } from "react";
import {
  createSubject as createSubjectRequest,
  deleteSubject as deleteSubjectRequest,
  getSubjects,
  updateSubject as updateSubjectRequest,
} from "../services/subject.service";
import type { Subject, SubjectInput } from "../types/subject";
import { requestErrorMessage } from "../utils/request-error";

function sortSubjects(subjects: Subject[]) {
  return [...subjects].sort((first, second) => first.name.localeCompare(second.name, "es"));
}

export function useSubjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSubjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      setSubjects(await getSubjects());
    } catch (requestError: unknown) {
      setError(requestErrorMessage(requestError, "No pudimos cargar tus materias"));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSubjects();
  }, [loadSubjects]);

  const createSubject = async (input: SubjectInput) => {
    const subject = await createSubjectRequest(input);
    setSubjects((current) => sortSubjects([...current, subject]));
    return subject;
  };

  const updateSubject = async (id: string, input: SubjectInput) => {
    const subject = await updateSubjectRequest(id, input);
    setSubjects((current) => sortSubjects(current.map((item) => (item.id === id ? subject : item))));
    return subject;
  };

  const deleteSubject = async (id: string) => {
    await deleteSubjectRequest(id);
    setSubjects((current) => current.filter((subject) => subject.id !== id));
  };

  return { subjects, isLoading, error, loadSubjects, createSubject, updateSubject, deleteSubject };
}
