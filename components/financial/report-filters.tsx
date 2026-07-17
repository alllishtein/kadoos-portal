import Link from "next/link";
import type {
  ExpenseCategory,
  IncomeCategory,
  TransactionSource,
  TransactionType,
} from "@prisma/client";

import {
  EXPENSE_CATEGORY_LABELS_FA,
  INCOME_CATEGORY_LABELS_FA,
  TRANSACTION_SOURCE_LABELS_FA,
  TRANSACTION_TYPE_LABELS_FA,
} from "@/lib/constants/finance";

export type FinanceReportFilterValues = {
  from?: string;
  to?: string;
  type?: string;
  category?: string;
  status?: string;
  source?: string;
};

type Props = {
  values: FinanceReportFilterValues;
};

const STATUS_OPTIONS = [
  { value: "ACTIVE", label: "فعال" },
  { value: "VOIDED", label: "ابطال‌شده" },
  { value: "ALL", label: "همه" },
] as const;

export function FinanceReportFilters({ values }: Props) {
  return (
    <form
      method="get"
      className="grid grid-cols-1 gap-3 border border-ink/20 p-3 md:grid-cols-3"
    >
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        از تاریخ
        <input
          type="date"
          name="from"
          defaultValue={values.from ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        تا تاریخ
        <input
          type="date"
          name="to"
          defaultValue={values.to ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm text-ink"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        نوع
        <select
          name="type"
          defaultValue={values.type ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          {(Object.keys(TRANSACTION_TYPE_LABELS_FA) as TransactionType[]).map(
            (t) => (
              <option key={t} value={t}>
                {TRANSACTION_TYPE_LABELS_FA[t]}
              </option>
            ),
          )}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        دسته‌بندی
        <select
          name="category"
          defaultValue={values.category ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          <optgroup label="درآمد">
            {(Object.keys(INCOME_CATEGORY_LABELS_FA) as IncomeCategory[]).map(
              (c) => (
                <option key={c} value={c}>
                  {INCOME_CATEGORY_LABELS_FA[c]}
                </option>
              ),
            )}
          </optgroup>
          <optgroup label="هزینه">
            {(Object.keys(EXPENSE_CATEGORY_LABELS_FA) as ExpenseCategory[]).map(
              (c) => (
                <option key={c} value={c}>
                  {EXPENSE_CATEGORY_LABELS_FA[c]}
                </option>
              ),
            )}
          </optgroup>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        وضعیت
        <select
          name="status"
          defaultValue={values.status ?? "ACTIVE"}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        منبع
        <select
          name="source"
          defaultValue={values.source ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          {(
            Object.keys(TRANSACTION_SOURCE_LABELS_FA) as TransactionSource[]
          ).map((s) => (
            <option key={s} value={s}>
              {TRANSACTION_SOURCE_LABELS_FA[s]}
            </option>
          ))}
        </select>
      </label>
      <div className="flex items-end gap-2 md:col-span-3">
        <button
          type="submit"
          className="h-9 border border-blueprint bg-blueprint px-4 text-sm text-paper"
        >
          اعمال فیلتر
        </button>
        <Link
          href="/admin/financial-reports"
          className="h-9 border border-ink/25 px-3 text-sm leading-9"
        >
          پیش‌فرض ۱۲ ماه
        </Link>
      </div>
    </form>
  );
}
