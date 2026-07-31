import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import { getPersianDateParts } from "@/lib/utils/persian-date";
import type { FinanceReportFilters } from "@/lib/validations/finance";
import type { FinanceReportRange } from "./filters";

export type FinanceReportAggregates = {
  byMonth: Array<{ month: string; income: number; expense: number }>;
  byIncomeCategory: Array<{ category: string; total: number }>;
  byExpenseCategory: Array<{ category: string; total: number }>;
  byCompany: Array<{
    companyId: string | null;
    label: string;
    income: number;
    expense: number;
  }>;
  byProject: Array<{
    projectId: string | null;
    label: string;
    income: number;
    expense: number;
  }>;
  pendingChecks: Array<{
    id: string;
    transactionNumber: string;
    amount: number;
    checkDueDate: Date | null;
    companyLabel: string | null;
  }>;
  transactionCount: number;
};

function jalaliMonthKey(d: Date) {
  const { year, month } = getPersianDateParts(d);
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function toDateInputValue(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function describeReportFilters(
  filters: FinanceReportFilters,
  range: FinanceReportRange,
) {
  return {
    from: toDateInputValue(range.from),
    to: toDateInputValue(range.to),
    type: filters.type,
    category: filters.incomeCategory ?? filters.expenseCategory ?? undefined,
    status: filters.status,
    source: filters.source,
    isDefaultRange: range.isDefault,
  };
}

const PENDING_CHECKS_SELECT = {
  id: true,
  transactionNumber: true,
  amount: true,
  checkDueDate: true,
  companyLabel: true,
  company: { select: { name: true } },
} as const;

/** Shared aggregation for HTML reports and summary CSV (identical filters → identical totals). */
export async function aggregateFinanceReports(
  where: Prisma.TransactionWhereInput,
  pendingWhere: Prisma.TransactionWhereInput,
): Promise<FinanceReportAggregates> {
  const [rows, pendingRows] = await Promise.all([
    prisma.transaction.findMany({
      where,
      select: {
        id: true,
        transactionNumber: true,
        type: true,
        incomeCategory: true,
        expenseCategory: true,
        amount: true,
        companyId: true,
        companyLabel: true,
        company: { select: { name: true } },
        projectId: true,
        project: { select: { name: true, code: true } },
        paymentMethod: true,
        checkDueDate: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    }),
    // Separate due-date query (ADR-045) — does not inherit report createdAt window.
    prisma.transaction.findMany({
      where: pendingWhere,
      select: PENDING_CHECKS_SELECT,
      orderBy: { checkDueDate: "asc" },
      take: 50,
    }),
  ]);

  const byMonthMap = new Map<string, { income: number; expense: number }>();
  const incomeCat = new Map<string, number>();
  const expenseCat = new Map<string, number>();
  const byCompany = new Map<
    string,
    { companyId: string | null; label: string; income: number; expense: number }
  >();
  const byProject = new Map<
    string,
    { projectId: string | null; label: string; income: number; expense: number }
  >();

  for (const row of rows) {
    const amount = Number(row.amount);
    const mk = jalaliMonthKey(row.createdAt);
    const month = byMonthMap.get(mk) ?? { income: 0, expense: 0 };
    if (row.type === "INCOME") month.income += amount;
    else month.expense += amount;
    byMonthMap.set(mk, month);

    if (row.type === "INCOME" && row.incomeCategory) {
      incomeCat.set(
        row.incomeCategory,
        (incomeCat.get(row.incomeCategory) ?? 0) + amount,
      );
    }
    if (row.type === "EXPENSE" && row.expenseCategory) {
      expenseCat.set(
        row.expenseCategory,
        (expenseCat.get(row.expenseCategory) ?? 0) + amount,
      );
    }

    const cKey = row.companyId ?? `label:${row.companyLabel ?? "none"}`;
    const cLabel = row.company?.name ?? row.companyLabel ?? "بدون شرکت";
    const c = byCompany.get(cKey) ?? {
      companyId: row.companyId,
      label: cLabel,
      income: 0,
      expense: 0,
    };
    if (row.type === "INCOME") c.income += amount;
    else c.expense += amount;
    byCompany.set(cKey, c);

    if (row.projectId) {
      const p = byProject.get(row.projectId) ?? {
        projectId: row.projectId,
        label: row.project?.name ?? row.projectId,
        income: 0,
        expense: 0,
      };
      if (row.type === "INCOME") p.income += amount;
      else p.expense += amount;
      byProject.set(row.projectId, p);
    }
  }

  const pendingChecks = pendingRows.map((r) => ({
    id: r.id,
    transactionNumber: r.transactionNumber,
    amount: Number(r.amount),
    checkDueDate: r.checkDueDate,
    companyLabel: r.company?.name ?? r.companyLabel,
  }));

  return {
    byMonth: [...byMonthMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, v]) => ({ month, ...v })),
    byIncomeCategory: [...incomeCat.entries()].map(([category, total]) => ({
      category,
      total,
    })),
    byExpenseCategory: [...expenseCat.entries()].map(([category, total]) => ({
      category,
      total,
    })),
    byCompany: [...byCompany.values()],
    byProject: [...byProject.values()],
    pendingChecks,
    transactionCount: rows.length,
  };
}
