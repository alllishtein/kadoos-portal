import type { Prisma } from "@prisma/client";

import {
  EXPENSE_CATEGORY_LABELS_FA,
  INCOME_CATEGORY_LABELS_FA,
  PAYMENT_METHOD_LABELS_FA,
  TRANSACTION_SOURCE_LABELS_FA,
  TRANSACTION_TYPE_LABELS_FA,
} from "@/lib/constants/finance";
import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { formatPersianDate, getPersianDateParts } from "@/lib/utils/persian-date";
import {
  financeExportFilterSchema,
  type FinanceExportFilters,
} from "@/lib/validations/finance";
import { FinancialServiceError } from "../errors";
import { assertFinanceAccess } from "../permissions";
import { buildTransactionWhere } from "../queries";
import { createCsvStream } from "./csv";

function parseExportFilters(raw: unknown): FinanceExportFilters {
  const parsed = financeExportFilterSchema.safeParse(raw ?? {});
  if (!parsed.success) {
    throw new FinancialServiceError("Invalid export filters", "VALIDATION");
  }
  return parsed.data;
}

function buildExportWhere(
  filters: FinanceExportFilters,
): Prisma.TransactionWhereInput {
  const where = buildTransactionWhere(filters);

  if (filters.source) {
    where.source = filters.source;
  }

  if (filters.status === "VOIDED") {
    where.voidedAt = { not: null };
  }

  return where;
}

function categoryLabel(row: {
  type: "INCOME" | "EXPENSE";
  incomeCategory: keyof typeof INCOME_CATEGORY_LABELS_FA | null;
  expenseCategory: keyof typeof EXPENSE_CATEGORY_LABELS_FA | null;
}): string {
  if (row.type === "INCOME" && row.incomeCategory) {
    return INCOME_CATEGORY_LABELS_FA[row.incomeCategory];
  }
  if (row.type === "EXPENSE" && row.expenseCategory) {
    return EXPENSE_CATEGORY_LABELS_FA[row.expenseCategory];
  }
  return "—";
}

function jalaliMonthKey(date: Date): string {
  const { year, month } = getPersianDateParts(date);
  return `${year}-${String(month).padStart(2, "0")}`;
}

export async function exportFinanceTransactionsCsv(
  actor: Actor,
  raw: unknown,
) {
  assertFinanceAccess(actor);
  const filters = parseExportFilters(raw);
  const where = buildExportWhere(filters);

  const rows = await prisma.transaction.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: {
      transactionNumber: true,
      type: true,
      source: true,
      incomeCategory: true,
      expenseCategory: true,
      amount: true,
      paymentMethod: true,
      checkDueDate: true,
      companyLabel: true,
      company: { select: { name: true } },
      project: { select: { name: true, code: true } },
      description: true,
      createdAt: true,
      voidedAt: true,
    },
  });

  function* csvRows(): Generator<unknown[]> {
    yield [
      "شماره تراکنش",
      "نوع",
      "منبع",
      "دسته‌بندی",
      "مبلغ",
      "روش پرداخت",
      "سررسید چک",
      "شرکت",
      "پروژه",
      "کد پروژه",
      "شرح",
      "تاریخ ایجاد",
      "وضعیت",
    ];
    for (const row of rows) {
      yield [
        row.transactionNumber,
        TRANSACTION_TYPE_LABELS_FA[row.type],
        TRANSACTION_SOURCE_LABELS_FA[row.source],
        categoryLabel(row),
        Number(row.amount),
        PAYMENT_METHOD_LABELS_FA[row.paymentMethod],
        row.checkDueDate ? formatPersianDate(row.checkDueDate) : "—",
        row.company?.name ?? row.companyLabel ?? "—",
        row.project?.name ?? "—",
        row.project?.code ?? "—",
        row.description ?? "—",
        formatPersianDate(row.createdAt),
        row.voidedAt ? "ابطال‌شده" : "فعال",
      ];
    }
  }

  return {
    fileName: "transactions.csv",
    stream: createCsvStream(csvRows()),
  };
}

export async function exportFinanceSummaryCsv(actor: Actor, raw: unknown) {
  assertFinanceAccess(actor);
  const filters = parseExportFilters(raw);
  const where = buildExportWhere(filters);

  const rows = await prisma.transaction.findMany({
    where,
    orderBy: { createdAt: "asc" },
    select: {
      type: true,
      amount: true,
      createdAt: true,
    },
  });

  const byMonth = new Map<string, { income: number; expense: number }>();
  let incomeTotal = 0;
  let expenseTotal = 0;

  for (const row of rows) {
    const amount = Number(row.amount);
    const key = jalaliMonthKey(row.createdAt);
    const bucket = byMonth.get(key) ?? { income: 0, expense: 0 };
    if (row.type === "INCOME") {
      bucket.income += amount;
      incomeTotal += amount;
    } else {
      bucket.expense += amount;
      expenseTotal += amount;
    }
    byMonth.set(key, bucket);
  }

  const months = [...byMonth.entries()].sort(([a], [b]) => a.localeCompare(b));

  function* csvRows(): Generator<unknown[]> {
    yield ["ماه (جلالی)", "درآمد", "هزینه", "خالص"];
    for (const [month, totals] of months) {
      yield [
        month,
        totals.income,
        totals.expense,
        totals.income - totals.expense,
      ];
    }
    yield [];
    yield ["جمع کل درآمد", incomeTotal];
    yield ["جمع کل هزینه", expenseTotal];
    yield ["خالص کل", incomeTotal - expenseTotal];
    yield ["تعداد تراکنش", rows.length];
  }

  return {
    fileName: "financial-summary.csv",
    stream: createCsvStream(csvRows()),
  };
}
