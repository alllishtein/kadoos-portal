import { Prisma } from "@prisma/client";

import type { DbClient } from "@/lib/services/recruitment/repository";

import { emptyRunTotals } from "../calc/totals";

export const payrollRunListInclude = {
  period: {
    select: {
      id: true,
      label: true,
      year: true,
      month: true,
      startDate: true,
      endDate: true,
      status: true,
    },
  },
  createdBy: { select: { id: true, name: true, mobile: true } },
} satisfies Prisma.PayrollRunInclude;

export const payrollRunDetailInclude = {
  ...payrollRunListInclude,
  paidBy: { select: { id: true, name: true, mobile: true } },
  ledgerTransaction: {
    select: {
      id: true,
      transactionNumber: true,
      amount: true,
      createdAt: true,
      voidedAt: true,
    },
  },
  lines: {
    orderBy: { employeeNumber: "asc" as const },
    include: {
      items: { orderBy: { sortOrder: "asc" as const } },
      employee: {
        select: {
          id: true,
          employeeNumber: true,
          user: { select: { id: true, name: true, mobile: true } },
        },
      },
    },
  },
  events: {
    orderBy: [{ createdAt: "asc" as const }, { id: "asc" as const }],
    include: {
      actor: { select: { id: true, name: true, mobile: true, role: true } },
    },
  },
} satisfies Prisma.PayrollRunInclude;

export async function nextRunNumber(db: DbClient): Promise<string> {
  const last = await db.payrollRun.findFirst({
    orderBy: { runNumber: "desc" },
    select: { runNumber: true },
  });
  let next = 1;
  if (last?.runNumber) {
    const match = /^PAY-(\d+)$/.exec(last.runNumber);
    if (match) next = Number(match[1]) + 1;
  }
  return `PAY-${String(next).padStart(6, "0")}`;
}

export function toDecimal(n: number): Prisma.Decimal {
  return new Prisma.Decimal(n);
}

export function clearedRunTotalsData() {
  const empty = emptyRunTotals();
  return {
    employeeCount: empty.employeeCount,
    grossTotal: toDecimal(empty.grossTotal),
    deductionTotal: toDecimal(empty.deductionTotal),
    advanceTotal: toDecimal(empty.advanceTotal),
    netTotal: toDecimal(empty.netTotal),
    generatedAt: null as Date | null,
  };
}
