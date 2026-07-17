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

export function TransactionTable({ items }: Props) {
  if (items.length === 0) {
    return (
      <Alert tone="info" title="تراکنشی نیست">
        با این فیلتر موردی یافت نشد.
      </Alert>
    );
  }

  return (
    <div className="overflow-x-auto border border-ink/20">
      <table className="w-full min-w-[800px] text-sm">
        <thead>
          <tr className="border-b border-ink/20 bg-paper-dim/70 text-start">
            <th className="px-3 py-2 font-mono text-[10px] font-normal">شماره</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">نوع</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">مبلغ</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">دسته</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">شرکت / پروژه</th>
            <th className="px-3 py-2 font-mono text-[10px] font-normal">تاریخ</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => {
            const category =
              row.type === "INCOME" && row.incomeCategory
                ? INCOME_CATEGORY_LABELS_FA[row.incomeCategory]
                : row.expenseCategory
                  ? EXPENSE_CATEGORY_LABELS_FA[row.expenseCategory]
                  : "—";
            return (
              <tr
                key={row.id}
                className={`border-b border-ink/10 hover:bg-paper-dim/40 ${row.voidedAt ? "opacity-50" : ""}`}
              >
                <td className="px-3 py-2">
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
                </td>
                <td className="px-3 py-2">
                  {TRANSACTION_TYPE_LABELS_FA[row.type]}
                  <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] text-ink-soft">
                    {PAYMENT_METHOD_LABELS_FA[row.paymentMethod]}
                    {row.source === "PAYROLL" ? (
                      <Badge className="border-blueprint/40 bg-blueprint/10">
                        {TRANSACTION_SOURCE_LABELS_FA[row.source]}
                      </Badge>
                    ) : null}
                  </div>
                </td>
                <td className="px-3 py-2 font-mono" data-latin-nums="true">
                  {money(row.amount)}
                </td>
                <td className="px-3 py-2 text-ink-soft">{category}</td>
                <td className="px-3 py-2 text-ink-soft">
                  {row.company?.name ?? row.companyLabel ?? "—"}
                  {row.project ? (
                    <p className="text-[10px]">{row.project.name}</p>
                  ) : null}
                </td>
                <td
                  className="px-3 py-2 font-mono text-xs text-ink-soft"
                  data-latin-nums="true"
                >
                  {new Intl.DateTimeFormat("fa-IR").format(new Date(row.createdAt))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
