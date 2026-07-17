import Link from "next/link";

import { PAYROLL_RUN_STATUS_LABELS_FA } from "@/lib/constants/payroll";

type HistoryRun = {
  id: string;
  runNumber: string;
  status: keyof typeof PAYROLL_RUN_STATUS_LABELS_FA;
  employeeCount: number;
  grossTotal: string;
  deductionTotal: string;
  advanceTotal: string;
  netTotal: string;
  currency: string;
  period: { label: string };
};

function amount(value: string) {
  return new Intl.NumberFormat("fa-IR").format(Number(value));
}

export function PayrollHistoryTable({ items }: { items: HistoryRun[] }) {
  return (
    <div className="overflow-x-auto border border-ink/20">
      <table className="w-full min-w-[850px] text-sm">
        <thead className="bg-paper-dim text-ink-soft">
          <tr>
            <th className="px-3 py-2 text-start font-medium">دوره</th>
            <th className="px-3 py-2 text-start font-medium">اجرا</th>
            <th className="px-3 py-2 text-start font-medium">وضعیت</th>
            <th className="px-3 py-2 text-start font-medium">کارمند</th>
            <th className="px-3 py-2 text-start font-medium">ناخالص</th>
            <th className="px-3 py-2 text-start font-medium">کسورات</th>
            <th className="px-3 py-2 text-start font-medium">مساعده</th>
            <th className="px-3 py-2 text-start font-medium">خالص</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-3 py-8 text-center text-ink-soft">
                اجرای منطبق یافت نشد.
              </td>
            </tr>
          ) : (
            items.map((run) => (
              <tr key={run.id} className="border-t border-ink/10">
                <td className="px-3 py-2">{run.period.label}</td>
                <td className="px-3 py-2">
                  <Link
                    href={`/admin/payroll/runs/${run.id}`}
                    className="font-mono text-blueprint hover:underline"
                    data-latin-nums="true"
                  >
                    {run.runNumber}
                  </Link>
                </td>
                <td className="px-3 py-2">
                  {PAYROLL_RUN_STATUS_LABELS_FA[run.status]}
                </td>
                <td className="px-3 py-2">{run.employeeCount}</td>
                <td className="px-3 py-2" data-latin-nums="true">
                  {amount(run.grossTotal)}
                </td>
                <td className="px-3 py-2" data-latin-nums="true">
                  {amount(run.deductionTotal)}
                </td>
                <td className="px-3 py-2" data-latin-nums="true">
                  {amount(run.advanceTotal)}
                </td>
                <td className="px-3 py-2 font-medium" data-latin-nums="true">
                  {amount(run.netTotal)} {run.currency}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
