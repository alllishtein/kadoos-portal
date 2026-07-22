import type { PayrollRunStatus, Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import {
  payrollHistoryReportQuerySchema,
  payrollSummaryReportQuerySchema,
} from "@/lib/validations/payroll";
import { PayrollServiceError } from "../errors";
import { assertPayrollReportAccess } from "../permissions";

export type PayrollReportFilters = {
  year?: number;
  month?: number;
  status?: PayrollRunStatus;
  employeeId?: string;
};

export function buildPayrollLineReportWhere(
  filters: PayrollReportFilters,
): Prisma.PayrollLineWhereInput {
  return {
    ...(filters.employeeId ? { employeeId: filters.employeeId } : {}),
    run: {
      ...(filters.status ? { status: filters.status } : {}),
      period: {
        ...(filters.year != null ? { year: filters.year } : {}),
        ...(filters.month != null ? { month: filters.month } : {}),
      },
    },
  };
}

export function buildPayrollRunReportWhere(
  filters: PayrollReportFilters,
): Prisma.PayrollRunWhereInput {
  return {
    ...(filters.status ? { status: filters.status } : {}),
    period: {
      ...(filters.year != null ? { year: filters.year } : {}),
      ...(filters.month != null ? { month: filters.month } : {}),
    },
    ...(filters.employeeId
      ? { lines: { some: { employeeId: filters.employeeId } } }
      : { lines: { some: {} } }),
  };
}

function parseSummaryFilters(raw: unknown): PayrollReportFilters {
  const parsed = payrollSummaryReportQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid report filters", "VALIDATION");
  }
  return parsed.data;
}

export async function getPayrollSummary(actor: Actor, raw: unknown) {
  await assertPayrollReportAccess(actor);
  const filters = parseSummaryFilters(raw);
  const lineWhere = buildPayrollLineReportWhere(filters);
  const runWhere = buildPayrollRunReportWhere(filters);

  const [aggregate, employees, runStatuses] = await prisma.$transaction([
      prisma.payrollLine.aggregate({
        where: lineWhere,
        _sum: {
          grossAmount: true,
          deductionsTotal: true,
          advanceRecoveryTotal: true,
          netAmount: true,
        },
        _count: { _all: true },
      }),
      prisma.payrollLine.findMany({
        where: lineWhere,
        distinct: ["employeeId"],
        select: { employeeId: true },
      }),
      prisma.payrollRun.findMany({
        where: runWhere,
        select: { status: true },
      }),
    ]);

  const statusBreakdown: Partial<Record<PayrollRunStatus, number>> = {};
  for (const row of runStatuses) {
    statusBreakdown[row.status] = (statusBreakdown[row.status] ?? 0) + 1;
  }
  const statuses = Object.keys(statusBreakdown) as PayrollRunStatus[];

  return {
    filters,
    employeeCount: employees.length,
    lineCount: aggregate._count._all,
    runCount: runStatuses.length,
    grossTotal: String(aggregate._sum.grossAmount ?? 0),
    deductionsTotal: String(aggregate._sum.deductionsTotal ?? 0),
    advanceRecoveryTotal: String(
      aggregate._sum.advanceRecoveryTotal ?? 0,
    ),
    netTotal: String(aggregate._sum.netAmount ?? 0),
    paymentStatus:
      statuses.length === 0
        ? "NONE"
        : statuses.length === 1
          ? statuses[0]
          : "MIXED",
    statusBreakdown,
  };
}

export async function getHistoricalPayrollReport(actor: Actor, raw: unknown) {
  await assertPayrollReportAccess(actor);
  const parsed = payrollHistoryReportQuerySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new PayrollServiceError("Invalid history filters", "VALIDATION");
  }

  const { page, pageSize, ...filters } = parsed.data;
  const where = buildPayrollRunReportWhere(filters);
  const skip = (page - 1) * pageSize;

  const [items, total] = await prisma.$transaction([
    prisma.payrollRun.findMany({
      where,
      select: {
        id: true,
        runNumber: true,
        status: true,
        currency: true,
        employeeCount: true,
        grossTotal: true,
        deductionTotal: true,
        advanceTotal: true,
        netTotal: true,
        generatedAt: true,
        paidAt: true,
        period: {
          select: { id: true, label: true, year: true, month: true },
        },
      },
      orderBy: [
        { period: { year: "desc" } },
        { period: { month: "desc" } },
        { createdAt: "desc" },
      ],
      skip,
      take: pageSize,
    }),
    prisma.payrollRun.count({ where }),
  ]);

  return {
    items: items.map((run) => ({
      ...run,
      grossTotal: run.grossTotal.toString(),
      deductionTotal: run.deductionTotal.toString(),
      advanceTotal: run.advanceTotal.toString(),
      netTotal: run.netTotal.toString(),
    })),
    total,
    page,
    pageSize,
    filters,
  };
}

export async function listPayrollReportEmployees(actor: Actor) {
  await assertPayrollReportAccess(actor);
  return prisma.employeeProfile.findMany({
    select: {
      id: true,
      employeeNumber: true,
      user: { select: { name: true } },
    },
    orderBy: { employeeNumber: "asc" },
  });
}
