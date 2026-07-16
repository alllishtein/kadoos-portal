import Link from "next/link";
import type {
  ExpenseCategory,
  IncomeCategory,
  PaymentMethod,
  TransactionType,
} from "@prisma/client";

import {
  EXPENSE_CATEGORY_LABELS_FA,
  INCOME_CATEGORY_LABELS_FA,
  PAYMENT_METHOD_LABELS_FA,
  TRANSACTION_TYPE_LABELS_FA,
} from "@/lib/constants/finance";

type Props = {
  values: Record<string, string | undefined>;
  companies: Array<{ id: string; name: string }>;
  projects: Array<{ id: string; name: string }>;
};

export function TransactionFilters({ values, companies, projects }: Props) {
  return (
    <form
      method="get"
      className="grid grid-cols-1 gap-3 border border-ink/20 p-3 md:grid-cols-3"
    >
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        جستجو
        <input
          name="q"
          defaultValue={values.q ?? ""}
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
        روش پرداخت
        <select
          name="paymentMethod"
          defaultValue={values.paymentMethod ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          {(Object.keys(PAYMENT_METHOD_LABELS_FA) as PaymentMethod[]).map((m) => (
            <option key={m} value={m}>
              {PAYMENT_METHOD_LABELS_FA[m]}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        دسته درآمد
        <select
          name="incomeCategory"
          defaultValue={values.incomeCategory ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          {(Object.keys(INCOME_CATEGORY_LABELS_FA) as IncomeCategory[]).map(
            (c) => (
              <option key={c} value={c}>
                {INCOME_CATEGORY_LABELS_FA[c]}
              </option>
            ),
          )}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        دسته هزینه
        <select
          name="expenseCategory"
          defaultValue={values.expenseCategory ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          {(Object.keys(EXPENSE_CATEGORY_LABELS_FA) as ExpenseCategory[]).map(
            (c) => (
              <option key={c} value={c}>
                {EXPENSE_CATEGORY_LABELS_FA[c]}
              </option>
            ),
          )}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        شرکت
        <select
          name="companyId"
          defaultValue={values.companyId ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        پروژه
        <select
          name="projectId"
          defaultValue={values.projectId ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        >
          <option value="">همه</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        از تاریخ
        <input
          type="date"
          name="createdFrom"
          defaultValue={values.createdFrom ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-ink-soft">
        تا تاریخ
        <input
          type="date"
          name="createdTo"
          defaultValue={values.createdTo ?? ""}
          className="h-9 border border-ink/25 bg-paper px-2 text-sm"
        />
      </label>
      <label className="flex items-center gap-2 text-xs text-ink-soft md:col-span-1">
        <input
          type="checkbox"
          name="includeVoided"
          value="true"
          defaultChecked={values.includeVoided === "true"}
        />
        نمایش ابطال‌شده‌ها
      </label>
      <div className="flex items-end gap-2">
        <button
          type="submit"
          className="h-9 border border-blueprint bg-blueprint px-4 text-sm text-paper"
        >
          اعمال فیلتر
        </button>
        <Link
          href="/admin/financial"
          className="h-9 border border-ink/25 px-3 text-sm leading-9"
        >
          پاک کردن
        </Link>
      </div>
    </form>
  );
}
