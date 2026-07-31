import {
  EXPENSE_CATEGORY_LABELS_FA,
  INCOME_CATEGORY_LABELS_FA,
  PAYMENT_METHOD_LABELS_FA,
  TRANSACTION_SOURCE_LABELS_FA,
  TRANSACTION_TYPE_LABELS_FA,
} from "@/lib/constants/finance";
import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";
import { formatPersianDate } from "@/lib/utils/persian-date";
import { assertFinanceExportAccess } from "../permissions";
import {
  aggregateFinanceReports,
  describeReportFilters,
} from "./aggregate";
import { createCsvStream } from "./csv";
import { parseFinanceReportQuery } from "./filters";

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

export async function exportFinanceTransactionsCsv(
  actor: Actor,
  raw: unknown,
) {
  await assertFinanceExportAccess(actor);
  const { where } = parseFinanceReportQuery(raw);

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
  await assertFinanceExportAccess(actor);
  const { filters, range, where, pendingWhere } = parseFinanceReportQuery(raw);
  const aggregates = await aggregateFinanceReports(where, pendingWhere);
  const described = describeReportFilters(filters, range);

  let incomeTotal = 0;
  let expenseTotal = 0;

  function* csvRows(): Generator<unknown[]> {
    yield ["ماه (جلالی)", "درآمد", "هزینه", "خالص"];
    for (const row of aggregates.byMonth) {
      incomeTotal += row.income;
      expenseTotal += row.expense;
      yield [row.month, row.income, row.expense, row.income - row.expense];
    }
    yield [];
    yield ["جمع کل درآمد", incomeTotal];
    yield ["جمع کل هزینه", expenseTotal];
    yield ["خالص کل", incomeTotal - expenseTotal];
    yield ["تعداد تراکنش", aggregates.transactionCount];
    yield ["بازه از", described.from];
    yield ["بازه تا", described.to];
  }

  return {
    fileName: "financial-summary.csv",
    stream: createCsvStream(csvRows()),
  };
}
