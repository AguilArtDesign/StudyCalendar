import { apiRequest } from "./api";
import type { DashboardSummary } from "../types/dashboard";

function currentDayRange() {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return { todayStart: todayStart.toISOString(), todayEnd: todayEnd.toISOString() };
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const range = currentDayRange();
  const query = new URLSearchParams(range);
  const result = await apiRequest<{ dashboard: DashboardSummary }>(`/dashboard/summary?${query.toString()}`);
  return result.dashboard;
}
