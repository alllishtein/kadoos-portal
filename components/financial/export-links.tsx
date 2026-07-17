import Link from "next/link";

import type { FinanceReportFilterValues } from "./report-filters";

type Props = {
  values: FinanceReportFilterValues;
  exports: Array<{ path: string; label: string }>;
};

function buildExportQuery(values: FinanceReportFilterValues): string {
  const query = new URLSearchParams();
  if (values.from) query.set("from", values.from);
  if (values.to) query.set("to", values.to);
  if (values.type) query.set("type", values.type);
  if (values.category) query.set("category", values.category);
  if (values.status) query.set("status", values.status);
  if (values.source) query.set("source", values.source);
  return query.size > 0 ? `?${query.toString()}` : "";
}

export function FinanceExportLinks({ values, exports }: Props) {
  const suffix = buildExportQuery(values);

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
