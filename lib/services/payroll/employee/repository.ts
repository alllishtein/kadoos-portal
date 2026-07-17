import type { Prisma } from "@prisma/client";

import type { DbClient } from "@/lib/services/recruitment/repository";

export const employeePayrollHistorySelect = {
  id: true,
  employeeNumber: true,
  employeeName: true,
  currency: true,
  grossAmount: true,
  deductionsTotal: true,
  advanceRecoveryTotal: true,
  netAmount: true,
  run: {
    select: {
      id: true,
      runNumber: true,
      status: true,
      paidAt: true,
      period: {
        select: {
          id: true,
          label: true,
          year: true,
          month: true,
        },
      },
    },
  },
} satisfies Prisma.PayrollLineSelect;

export const employeePayrollDetailSelect = {
  ...employeePayrollHistorySelect,
  baseSalary: true,
  earningsTotal: true,
  notes: true,
  items: {
    orderBy: [{ sortOrder: "asc" as const }, { createdAt: "asc" as const }],
    select: {
      id: true,
      kind: true,
      source: true,
      label: true,
      amount: true,
      isTaxable: true,
      sortOrder: true,
    },
  },
  payslipArtifact: {
    select: {
      id: true,
      fileName: true,
      mimeType: true,
      sizeBytes: true,
      generatedAt: true,
    },
  },
} satisfies Prisma.PayrollLineSelect;

export function findEmployeeProfileByUserId(db: DbClient, userId: string) {
  return db.employeeProfile.findUnique({
    where: { userId },
    select: {
      id: true,
      userId: true,
      employeeNumber: true,
      user: { select: { name: true, isActive: true } },
    },
  });
}

export function countPaidPayrollLines(
  db: DbClient,
  employeeId: string,
  periodFilter: Prisma.PayrollPeriodWhereInput,
) {
  return db.payrollLine.count({
    where: {
      employeeId,
      run: {
        status: "PAID",
        period: periodFilter,
      },
    },
  });
}

export function findPaidPayrollLines(
  db: DbClient,
  employeeId: string,
  periodFilter: Prisma.PayrollPeriodWhereInput,
  pagination: { skip: number; take: number },
) {
  return db.payrollLine.findMany({
    where: {
      employeeId,
      run: {
        status: "PAID",
        period: periodFilter,
      },
    },
    select: employeePayrollHistorySelect,
    orderBy: [
      { run: { period: { year: "desc" } } },
      { run: { period: { month: "desc" } } },
      { run: { paidAt: "desc" } },
      { createdAt: "desc" },
    ],
    skip: pagination.skip,
    take: pagination.take,
  });
}

export function findOwnedPaidPayrollLine(
  db: DbClient,
  lineId: string,
  employeeId: string,
) {
  return db.payrollLine.findFirst({
    where: {
      id: lineId,
      employeeId,
      run: { status: "PAID" },
    },
    select: employeePayrollDetailSelect,
  });
}
