import Link from "next/link";

import { RunStatusBadge } from "@/components/payroll/run-status-badge";
import type { PayrollRunStatus } from "@prisma/client";

type RunRow = {
  id: string;
  runNumber: string;
  status: PayrollRunStatus;
  employeeCount: number;
  netTotal: unknown;
  generatedAt: string | Date | null;
  period: {
    id: string;
    label: string;
    year: number;
    month: number;
  };
  createdBy: { name: string | null };
};

type Props = {
  runs: RunRow[];
};

function money(v: unknown) {
  return Number(v).toLocaleString("fa-IR");
}

export function RunTable({ runs }: Props) {
  return (
    <div className="overflow-x-auto border border-ink/15">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="border-b border-ink/15 bg-paper-dim">
          <tr>
            <th className="px-3 py-2 text-start font-medium">شماره</th>
            <th className="px-3 py-2 text-start font-medium">دوره</th>
            <th className="px-3 py-2 text-start font-medium">وضعیت</th>
            <th className="px-3 py-2 text-start font-medium">کارمندان</th>
            <th className="px-3 py-2 text-start font-medium">خالص</th>
            <th className="px-3 py-2 text-start font-medium">ایجادکننده</th>
          </tr>
        </thead>
        <tbody>
          {runs.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-3 py-6 text-ink-soft">
                اجرای حقوقی ثبت نشده است.
              </td>
            </tr>
          ) : (
            runs.map((run) => (
              <tr key={run.id} className="border-b border-ink/10">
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
                  {run.period.label}
                  <span
                    className="ms-2 font-mono text-xs text-ink-soft"
                    data-latin-nums="true"
                  >
                    {run.period.year}/{String(run.period.month).padStart(2, "0")}
                  </span>
                </td>
                <td className="px-3 py-2">
                  <RunStatusBadge status={run.status} />
                </td>
                <td className="px-3 py-2 font-mono" data-latin-nums="true">
                  {run.employeeCount}
                </td>
                <td className="px-3 py-2 font-mono" data-latin-nums="true">
                  {money(run.netTotal)}
                </td>
                <td className="px-3 py-2">{run.createdBy.name ?? "—"}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
