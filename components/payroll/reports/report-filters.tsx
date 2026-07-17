import Link from "next/link";

import { PAYROLL_RUN_STATUS_LABELS_FA } from "@/lib/constants/payroll";

type EmployeeOption = {
  id: string;
  employeeNumber: string;
  user: { name: string | null };
};

export type PayrollReportFilterValues = {
  year?: string;
  month?: string;
  status?: string;
  employeeId?: string;
};

type Props = {
  action: string;
  values: PayrollReportFilterValues;
  employees: EmployeeOption[];
};

export function PayrollReportFilters({ action, values, employees }: Props) {
  return (
    <form
      action={action}
      className="grid gap-3 border border-ink/20 p-3 md:grid-cols-2 lg:grid-cols-5"
    >
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-soft">سال شمسی</span>
        <input
          name="year"
          inputMode="numeric"
          defaultValue={values.year ?? ""}
          placeholder="مثال: ۱۴۰۵"
          className="border border-ink/20 bg-paper px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-soft">ماه</span>
        <input
          name="month"
          inputMode="numeric"
          defaultValue={values.month ?? ""}
          placeholder="۱ تا ۱۲"
          className="border border-ink/20 bg-paper px-3 py-2"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-soft">وضعیت</span>
        <select
          name="status"
          defaultValue={values.status ?? ""}
          className="border border-ink/20 bg-paper px-3 py-2"
        >
          <option value="">همه وضعیت‌ها</option>
          {Object.entries(PAYROLL_RUN_STATUS_LABELS_FA).map(
            ([status, label]) => (
              <option key={status} value={status}>
                {label}
              </option>
            ),
          )}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-soft">کارمند</span>
        <select
          name="employeeId"
          defaultValue={values.employeeId ?? ""}
          className="border border-ink/20 bg-paper px-3 py-2"
        >
          <option value="">همه کارمندان</option>
          {employees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.user.name ?? "بدون نام"} — {employee.employeeNumber}
            </option>
          ))}
        </select>
      </label>
      <div className="flex items-end gap-2">
        <button
          type="submit"
          className="border border-blueprint bg-blueprint px-4 py-2 text-sm text-paper"
        >
          اعمال
        </button>
        <Link
          href={action}
          className="border border-ink/25 px-3 py-2 text-sm hover:bg-paper-dim"
        >
          پاک‌کردن
        </Link>
      </div>
    </form>
  );
}
