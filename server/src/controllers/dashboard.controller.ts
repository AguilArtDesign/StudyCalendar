import type { RequestHandler } from "express";
import { getDashboardSummary } from "../services/dashboard.service.js";
import { authenticatedUserId } from "../utils/authenticated-user.js";
import type { DashboardQuery } from "../validators/dashboard.validators.js";

export const summary: RequestHandler<Record<string, never>, unknown, unknown, DashboardQuery> = async (request, response) => {
  const dashboard = await getDashboardSummary(authenticatedUserId(request), request.query);
  response.json({ success: true, data: { dashboard } });
};
