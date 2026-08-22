import { useCallback, useEffect, useState } from "react";
import { getDashboardSummary } from "../services/dashboard.service";
import type { DashboardSummary } from "../types/dashboard";
import { requestErrorMessage } from "../utils/request-error";
import { TASKS_CHANGED_EVENT } from "../utils/task-events";

export function useDashboard() {
  const [dashboard, setDashboard] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      setDashboard(await getDashboardSummary());
    } catch (requestError: unknown) {
      setError(requestErrorMessage(requestError, "No pudimos cargar el resumen académico"));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    const refreshDashboard = () => void loadDashboard();
    window.addEventListener(TASKS_CHANGED_EVENT, refreshDashboard);
    return () => window.removeEventListener(TASKS_CHANGED_EVENT, refreshDashboard);
  }, [loadDashboard]);

  return { dashboard, isLoading, error, reload: loadDashboard };
}
