import { prisma } from "../config/database.js";
import type { DashboardQuery } from "../validators/dashboard.validators.js";

const upcomingTaskSelect = {
  id: true,
  subjectId: true,
  title: true,
  startDate: true,
  endDate: true,
  allDay: true,
  color: true,
  status: true,
  priority: true,
  subject: {
    select: {
      id: true,
      name: true,
      color: true,
    },
  },
} as const;

export async function getDashboardSummary(userId: string, query: DashboardQuery) {
  const todayStart = new Date(query.todayStart);
  const todayEnd = new Date(query.todayEnd);
  const now = new Date();

  const [pending, completed, today, subjects, upcoming] = await prisma.$transaction([
    prisma.task.count({ where: { userId, status: "PENDING" } }),
    prisma.task.count({ where: { userId, status: "COMPLETED" } }),
    prisma.task.count({
      where: {
        userId,
        startDate: { lt: todayEnd },
        endDate: { gt: todayStart },
      },
    }),
    prisma.subject.count({ where: { userId } }),
    prisma.task.findMany({
      where: {
        userId,
        status: "PENDING",
        startDate: { gte: now },
      },
      orderBy: [{ startDate: "asc" }, { createdAt: "asc" }],
      take: 6,
      select: upcomingTaskSelect,
    }),
  ]);

  return {
    counts: { pending, completed, today, subjects },
    upcoming,
  };
}
