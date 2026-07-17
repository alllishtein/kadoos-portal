import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { assertReportsAccess } from "../permissions";

export type FinanceReportBundle = {
  byMonth: Array<{ month: string; income: number; expense: number }>;
  byIncomeCategory: Array<{ category: string; total: number }>;
  byExpenseCategory: Array<{ category: string; total: number }>;
  byCompany: Array<{ companyId: string | null; label: string; income: number; expense: number }>;
  byProject: Array<{ projectId: string | null; label: string; income: number; expense: number }>;
  pendingChecks: Array<{
    id: string;
    transactionNumber: string;
    amount: number;
    checkDueDate: Date | null;
    companyLabel: string | null;
  }>;
};

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export async function getFinanceReports(actor: Actor): Promise<FinanceReportBundle> {
  assertReportsAccess(actor);

  const since = new Date();
  since.setMonth(since.getMonth() - 11);
  since.setDate(1);
  since.setHours(0, 0, 0, 0);

  const rows = await prisma.transaction.findMany({
    where: { voidedAt: null, createdAt: { gte: since } },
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
  });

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
    const mk = monthKey(row.createdAt);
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

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const pendingChecks = await prisma.transaction.findMany({
    where: {
      voidedAt: null,
      paymentMethod: "CHECK",
      checkDueDate: { gte: today },
    },
    orderBy: { checkDueDate: "asc" },
    take: 50,
    select: {
      id: true,
      transactionNumber: true,
      amount: true,
      checkDueDate: true,
      companyLabel: true,
      company: { select: { name: true } },
    },
  });

  return {
    byMonth: [...byMonthMap.entries()].map(([month, v]) => ({
      month,
      ...v,
    })),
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
    pendingChecks: pendingChecks.map((r) => ({
      id: r.id,
      transactionNumber: r.transactionNumber,
      amount: Number(r.amount),
      checkDueDate: r.checkDueDate,
      companyLabel: r.company?.name ?? r.companyLabel,
    })),
  };
}
