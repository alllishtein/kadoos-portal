import Link from "next/link";
import type {
  ExpenseCategory,
  IncomeCategory,
  PaymentMethod,
  TransactionSource,
  TransactionType,
} from "@prisma/client";

import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/ui/responsive-table";
import {
  EXPENSE_CATEGORY_LABELS_FA,
  INCOME_CATEGORY_LABELS_FA,
  PAYMENT_METHOD_LABELS_FA,
  TRANSACTION_SOURCE_LABELS_FA,
  TRANSACTION_TYPE_LABELS_FA,
} from "@/lib/constants/finance";

export type TransactionRow = {
  id: string;
  transactionNumber: string;
  type: TransactionType;
  source: TransactionSource;
  amount: unknown;
  paymentMethod: PaymentMethod;
  incomeCategory: IncomeCategory | null;
  expenseCategory: ExpenseCategory | null;
  voidedAt: Date | string | null;
  createdAt: Date | string;
  company: { name: string } | null;
  companyLabel: string | null;
  project: { name: string; code: string | null } | null;
};

type Props = { items: TransactionRow[] };

function money(amount: unknown) {
  return new Intl.NumberFormat("fa-IR").format(Number(amount));
}

function categoryLabel(row: TransactionRow) {
  return row.type === "INCOME" && row.incomeCategory
    ? INCOME_CATEGORY_LABELS_FA[row.incomeCategory]
    : row.expenseCategory
      ? EXPENSE_CATEGORY_LABELS_FA[row.expenseCategory]
      : "—";
}

function companyProjectCell(row: TransactionRow) {
  return (
    <>
      {row.company?.name ?? row.companyLabel ?? "—"}
      {row.project ? <p className="text-[10px]">{row.project.name}</p> : null}
    </>
  );
}

function typeCell(row: TransactionRow) {
  return (
    <>
      {TRANSACTION_TYPE_LABELS_FA[row.type]}
      <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] text-ink-soft">
        {PAYMENT_METHOD_LABELS_FA[row.paymentMethod]}
        {row.source === "PAYROLL" ? (
          <Badge className="border-blueprint/40 bg-blueprint/10">
            {TRANSACTION_SOURCE_LABELS_FA[row.source]}
          </Badge>
        ) : null}
      </div>
    </>
  );
}

const columns: ResponsiveTableColumn<TransactionRow>[] = [
  {
    id: "number",
    header: "شماره",
    cell: (row) => (
      <>
        <Link
          href={`/admin/financial/${row.id}`}
          className="font-mono text-xs underline-offset-2 hover:underline"
          data-latin-nums="true"
        >
          {row.transactionNumber}
        </Link>
        {row.voidedAt ? (
          <span className="ms-2 text-[10px] text-signal">ابطال</span>
        ) : null}
      </>
    ),
    card: {
      role: "primary",
      value: (row) => (
        <span className="font-mono text-xs" data-latin-nums="true">
          {row.transactionNumber}
          {row.voidedAt ? (
            <span className="ms-2 text-[10px] font-sans text-signal">ابطال</span>
          ) : null}
        </span>
      ),
    },
  },
  {
    id: "type",
    header: "نوع",
    cell: (row) => typeCell(row),
    card: {
      role: "secondary",
      value: (row) => (
        <>
          {typeCell(row)}
          <span className="font-mono" data-latin-nums="true">
            {new Intl.DateTimeFormat("fa-IR").format(new Date(row.createdAt))}
          </span>
        </>
      ),
    },
  },
  {
    id: "amount",
    header: "مبلغ",
    cellClassName: "font-mono",
    cell: (row) => <span data-latin-nums="true">{money(row.amount)}</span>,
    card: { role: "field", label: "مبلغ" },
  },
  {
    id: "category",
    header: "دسته",
    cellClassName: "text-ink-soft",
    cell: (row) => categoryLabel(row),
    card: { role: "field", label: "دسته" },
  },
  {
    id: "company",
    header: "شرکت / پروژه",
    cellClassName: "text-ink-soft",
    cell: (row) => companyProjectCell(row),
    card: { role: "field", label: "شرکت / پروژه" },
  },
  {
    id: "createdAt",
    header: "تاریخ",
    cellClassName: "font-mono text-xs text-ink-soft",
    cell: (row) => (
      <span data-latin-nums="true">
        {new Intl.DateTimeFormat("fa-IR").format(new Date(row.createdAt))}
      </span>
    ),
  },
];

export function TransactionTable({ items }: Props) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="تراکنشی نیست">
        با این فیلتر موردی یافت نشد.
      </Alert>
    );
  }

  return (
    <ResponsiveTable
      items={items}
      getRowKey={(row) => row.id}
      getRowHref={(row) => `/admin/financial/${row.id}`}
      columns={columns}
      tableClassName="w-full text-sm"
      minWidthClassName="min-w-[800px]"
      getRowClassName={(row) => (row.voidedAt ? "opacity-50" : undefined)}
    />
  );
}
