import { z } from "zod";

const MAX_DASHBOARD_DAY_RANGE_MS = 48 * 60 * 60 * 1_000;

const dashboardDate = z.iso.datetime({
  offset: true,
  error: "La fecha debe incluir una zona horaria valida",
});

export const dashboardQuerySchema = z
  .strictObject({
    todayStart: dashboardDate,
    todayEnd: dashboardDate,
  })
  .refine((input) => new Date(input.todayEnd).getTime() > new Date(input.todayStart).getTime(), {
    message: "El final del dia debe ser posterior al inicio",
    path: ["todayEnd"],
  })
  .refine(
    (input) => new Date(input.todayEnd).getTime() - new Date(input.todayStart).getTime() <= MAX_DASHBOARD_DAY_RANGE_MS,
    {
      message: "El rango diario no puede superar 48 horas",
      path: ["todayEnd"],
    },
  );

export type DashboardQuery = z.infer<typeof dashboardQuerySchema>;
