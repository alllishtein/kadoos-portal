import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { ticketWhereForRole } from "@/lib/services/crm/visibility";
import { hasFinanceReportsAccess } from "@/lib/services/financial/permissions";
import { getFinanceReports } from "@/lib/services/financial/reports";
import { getOperationsReadScope } from "@/lib/services/operations/calendar/permissions";
import { getHistoricalPayrollReport } from "@/lib/services/payroll/reports/summary";
import { computeTicketSlaBucket } from "@/lib/services/tickets/sla";
import { getPersianMonthBounds } from "@/lib/utils/persian-date";
import { listRecentPersianMonthKeys } from "./cache";
import {
  hasOperationsWidgetAccess,
  hasPayrollWidgetAccess,
  hasTicketWidgetAccess,
} from "./permissions";

export type ChartDataset = {
  id: string;
  label: string;
  data: number[];
};

export type ChartReadySeries = {
  id: string;
  kind:
    | "payroll"
    | "finance"
    | "tickets"
    | "operations"
    | "today_activity";
  labels: string[];
  datasets: ChartDataset[];
};

export type DashboardChartBundle = {
  payroll: ChartReadySeries | null;
  finance: ChartReadySeries | null;
  tickets: ChartReadySeries | null;
  operations: ChartReadySeries | null;
};

function emptyBundle(): DashboardChartBundle {
  return {
    payroll: null,
    finance: null,
    tickets: null,
    operations: null,
  };
}

async function buildPayrollTrend(
  actor: Actor,
): Promise<ChartReadySeries | null> {
  if (!(await hasPayrollWidgetAccess(actor))) return null;

  const history = await getHistoricalPayrollReport(actor, {
    page: 1,
    pageSize: 6,
  });
  const items = [...history.items].reverse();
  if (items.length === 0) {
    return {
      id: "payroll-trend",
      kind: "payroll",
      labels: [],
      datasets: [
        { id: "gross", label: "ناخالص", data: [] },
        { id: "net", label: "خالص", data: [] },
      ],
    };
  }

  return {
    id: "payroll-trend",
    kind: "payroll",
    labels: items.map((run) => run.period.label),
    datasets: [
      {
        id: "gross",
        label: "ناخالص",
        data: items.map((run) => Number(run.grossTotal)),
      },
      {
        id: "net",
        label: "خالص",
        data: items.map((run) => Number(run.netTotal)),
      },
    ],
  };
}

async function buildFinanceTrend(
  actor: Actor,
): Promise<ChartReadySeries | null> {
  if (!(await hasFinanceReportsAccess(actor))) return null;

  const reports = await getFinanceReports(actor);
  return {
    id: "finance-trend",
    kind: "finance",
    labels: reports.byMonth.map((row) => row.month),
    datasets: [
      {
        id: "income",
        label: "درآمد",
        data: reports.byMonth.map((row) => row.income),
      },
      {
        id: "expense",
        label: "هزینه",
        data: reports.byMonth.map((row) => row.expense),
      },
    ],
  };
}

async function buildTicketTrend(
  actor: Actor,
): Promise<ChartReadySeries | null> {
  if (!(await hasTicketWidgetAccess(actor))) return null;

  const visibility = await ticketWhereForRole(actor);
  const months = listRecentPersianMonthKeys(6);
  const now = new Date();

  const monthStats = await Promise.all(
    months.map(async (month) => {
      const bounds = getPersianMonthBounds(month.year, month.month);
      const [created, breached] = await Promise.all([
        prisma.ticket.count({
          where: {
            AND: [
              visibility,
              { createdAt: { gte: bounds.from, lte: bounds.to } },
            ],
          },
        }),
        prisma.ticket.count({
          where: {
            AND: [
              visibility,
              {
                slaBreachedAt: { gte: bounds.from, lte: bounds.to },
              },
            ],
          },
        }),
      ]);

      // At-risk is a live window: count currently at-risk tickets created in month.
      const atRiskCandidates = await prisma.ticket.findMany({
        where: {
          AND: [
            visibility,
            { createdAt: { gte: bounds.from, lte: bounds.to } },
            { status: { not: "CLOSED" } },
            { dueAt: { not: null, gt: now } },
          ],
        },
        select: { dueAt: true, createdAt: true, status: true },
      });
      const atRisk = atRiskCandidates.filter(
        (row) =>
          computeTicketSlaBucket(
            {
              dueAt: row.dueAt,
              createdAt: row.createdAt,
              status: row.status,
            },
            now,
          ) === "at_risk",
      ).length;

      return { created, breached, atRisk };
    }),
  );

  return {
    id: "ticket-trend",
    kind: "tickets",
    labels: months.map((month) => month.label),
    datasets: [
      {
        id: "created",
        label: "ایجاد شده",
        data: monthStats.map((row) => row.created),
      },
      {
        id: "breached",
        label: "نقض SLA",
        data: monthStats.map((row) => row.breached),
      },
      {
        id: "at_risk",
        label: "در خطر",
        data: monthStats.map((row) => row.atRisk),
      },
    ],
  };
}

async function buildOperationsTrend(
  actor: Actor,
): Promise<ChartReadySeries | null> {
  if (!(await hasOperationsWidgetAccess(actor))) return null;

  const scope = await getOperationsReadScope(actor);
  const months = listRecentPersianMonthKeys(6);

  const monthCounts = await Promise.all(
    months.map(async (month) => {
      const bounds = getPersianMonthBounds(month.year, month.month);
      const [missions, visits] = await Promise.all([
        scope.includeMissions
          ? prisma.fieldMission.count({
              where: {
                status: "COMPLETED",
                completedAt: { gte: bounds.from, lte: bounds.to },
              },
            })
          : Promise.resolve(0),
        prisma.siteVisit.count({
          where: {
            AND: [
              scope.siteVisitWhere,
              {
                status: { in: ["REPORTED", "CLOSED"] },
                scheduledAt: { gte: bounds.from, lte: bounds.to },
              },
            ],
          },
        }),
      ]);
      return { missions, visits };
    }),
  );

  const missionCounts = monthCounts.map((row) => row.missions);
  const visitCounts = monthCounts.map((row) => row.visits);

  const datasets: ChartDataset[] = [
    {
      id: "site-visits",
      label: "بازدیدهای گزارش‌شده/بسته‌شده",
      data: visitCounts,
    },
  ];
  if (scope.includeMissions) {
    datasets.unshift({
      id: "missions",
      label: "مأموریت‌های تکمیل‌شده",
      data: missionCounts,
    });
  }

  return {
    id: "operations-trend",
    kind: "operations",
    labels: months.map((month) => month.label),
    datasets,
  };
}

/**
 * Chart-ready series only. No chart library and no rendering.
 * Each series is null when the actor's ACL forbids that domain.
 */
export async function getDashboardChartBundle(
  actor: Actor,
): Promise<DashboardChartBundle> {
  const [
    canPayroll,
    canFinance,
    canTickets,
    canOps,
  ] = await Promise.all([
    hasPayrollWidgetAccess(actor),
    hasFinanceReportsAccess(actor),
    hasTicketWidgetAccess(actor),
    hasOperationsWidgetAccess(actor),
  ]);
  if (!canPayroll && !canFinance && !canTickets && !canOps) {
    return emptyBundle();
  }

  const [payroll, finance, tickets, operations] = await Promise.all([
    buildPayrollTrend(actor),
    buildFinanceTrend(actor),
    buildTicketTrend(actor),
    buildOperationsTrend(actor),
  ]);

  return { payroll, finance, tickets, operations };
}
