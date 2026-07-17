import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { FinancialServiceError } from "./errors";
import { assertFinanceAccess } from "./permissions";
import {
  financialFilterSchema,
  type FinancialFilters,
} from "@/lib/validations/finance";

function parseDayBound(value: string | undefined, endOfDay: boolean): Date | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return undefined;
  if (endOfDay && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    d.setHours(23, 59, 59, 999);
  }
  return d;
}

export { parseDayBound };

export function buildTransactionWhere(
  filters: FinancialFilters,
): Prisma.TransactionWhereInput {
  const where: Prisma.TransactionWhereInput = {};

  if (!filters.includeVoided) {
    where.voidedAt = null;
  }

  if (filters.type) where.type = filters.type;
  if (filters.incomeCategory) where.incomeCategory = filters.incomeCategory;
  if (filters.expenseCategory) where.expenseCategory = filters.expenseCategory;
  if (filters.paymentMethod) where.paymentMethod = filters.paymentMethod;
  if (filters.companyId) where.companyId = filters.companyId;
  if (filters.projectId) where.projectId = filters.projectId;

  const createdFrom = parseDayBound(filters.createdFrom, false);
  const createdTo = parseDayBound(filters.createdTo, true);
  if (createdFrom || createdTo) {
    where.createdAt = {};
    if (createdFrom) where.createdAt.gte = createdFrom;
    if (createdTo) where.createdAt.lte = createdTo;
  }

  const dueFrom = parseDayBound(filters.checkDueFrom, false);
  const dueTo = parseDayBound(filters.checkDueTo, true);
  if (dueFrom || dueTo) {
    where.checkDueDate = {};
    if (dueFrom) where.checkDueDate.gte = dueFrom;
    if (dueTo) where.checkDueDate.lte = dueTo;
  }

  if (filters.q) {
    where.OR = [
      { description: { contains: filters.q, mode: "insensitive" } },
      { companyLabel: { contains: filters.q, mode: "insensitive" } },
      { transactionNumber: { contains: filters.q, mode: "insensitive" } },
    ];
  }

  return where;
}

export async function listTransactions(actor: Actor, rawFilters: unknown) {
  assertFinanceAccess(actor);
  const parsed = financialFilterSchema.safeParse(rawFilters ?? {});
  if (!parsed.success) {
    throw new FinancialServiceError("Invalid filters", "VALIDATION");
  }

  const filters = parsed.data;
  const where = buildTransactionWhere(filters);
  const take = filters.take ?? 50;
  const skip = filters.skip ?? 0;

  const [items, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take,
      include: {
        company: { select: { id: true, name: true } },
        project: { select: { id: true, name: true, code: true } },
        createdBy: { select: { id: true, name: true, mobile: true } },
      },
    }),
    prisma.transaction.count({ where }),
  ]);

  return { items, total, skip, take };
}

function startOfMonth(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function endOfMonth(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
}

export type FinanceCounters = {
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyNet: number;
  pendingChecksCount: number;
  pendingChecksAmount: number;
  dueSoonChecksCount: number;
};

export async function getFinanceCounters(actor: Actor): Promise<FinanceCounters> {
  assertFinanceAccess(actor);

  const from = startOfMonth();
  const to = endOfMonth();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const in7 = new Date(today);
  in7.setDate(in7.getDate() + 7);
  in7.setHours(23, 59, 59, 999);

  const base = { voidedAt: null as Date | null };

  const [incomeAgg, expenseAgg, pending, dueSoon] = await Promise.all([
    prisma.transaction.aggregate({
      where: {
        ...base,
        type: "INCOME",
        createdAt: { gte: from, lte: to },
      },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: {
        ...base,
        type: "EXPENSE",
        createdAt: { gte: from, lte: to },
      },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: {
        ...base,
        paymentMethod: "CHECK",
        checkDueDate: { gte: today },
      },
      _sum: { amount: true },
      _count: { _all: true },
    }),
    prisma.transaction.aggregate({
      where: {
        ...base,
        paymentMethod: "CHECK",
        checkDueDate: { gte: today, lte: in7 },
      },
      _count: { _all: true },
    }),
  ]);

  const monthlyIncome = Number(incomeAgg._sum.amount ?? 0);
  const monthlyExpense = Number(expenseAgg._sum.amount ?? 0);

  return {
    monthlyIncome,
    monthlyExpense,
    monthlyNet: monthlyIncome - monthlyExpense,
    pendingChecksCount: pending._count._all,
    pendingChecksAmount: Number(pending._sum.amount ?? 0),
    dueSoonChecksCount: dueSoon._count._all,
  };
}
