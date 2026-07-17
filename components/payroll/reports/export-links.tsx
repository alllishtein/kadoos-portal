import Link from "next/link";

import type { PayrollReportFilterValues } from "./report-filters";

type Props = {
  values: PayrollReportFilterValues;
  exports: Array<{ path: string; label: string }>;
};

export function PayrollExportLinks({ values, exports }: Props) {
  const query = new URLSearchParams();
  if (values.year) query.set("year", values.year);
  if (values.month) query.set("month", values.month);
  if (values.status) query.set("status", values.status);
  if (values.employeeId) query.set("employeeId", values.employeeId);
  const suffix = query.size > 0 ? `?${query.toString()}` : "";

  return (
    <div className="flex flex-wrap gap-2">
      {exports.map((item) => (
        <Link
          key={item.path}
          href={`${item.path}${suffix}`}
          prefetch={false}
          className="border border-blueprint px-3 py-2 text-sm text-blueprint hover:bg-paper-dim"
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}
