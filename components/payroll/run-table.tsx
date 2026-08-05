import Link from "next/link";

import { RunStatusBadge } from "@/components/payroll/run-status-badge";
import {
  ResponsiveTable,
  type ResponsiveTableColumn,
} from "@/components/ui/responsive-table";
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

function periodCell(run: RunRow) {
  return (
    <>
      {run.period.label}
      <span
        className="ms-2 font-mono text-xs text-ink-soft"
        data-latin-nums="true"
      >
        {run.period.year}/{String(run.period.month).padStart(2, "0")}
      </span>
    </>
  );
}

const columns: ResponsiveTableColumn<RunRow>[] = [
  {
    id: "runNumber",
    header: "شماره",
    headerClassName: "font-sans text-sm font-medium",
    cell: (run) => (
      <Link
        href={`/admin/payroll/runs/${run.id}`}
        className="font-mono text-blueprint hover:underline"
        data-latin-nums="true"
      >
        {run.runNumber}
      </Link>
    ),
    card: {
      role: "primary",
      value: (run) => (
        <span className="font-mono text-sm" data-latin-nums="true">
          {run.runNumber}
        </span>
      ),
    },
  },
  {
    id: "period",
    header: "دوره",
    headerClassName: "font-sans text-sm font-medium",
    cell: (run) => periodCell(run),
  },
  {
    id: "status",
    header: "وضعیت",
    headerClassName: "font-sans text-sm font-medium",
    cell: (run) => <RunStatusBadge status={run.status} />,
    card: {
      role: "secondary",
      value: (run) => (
        <>
          <RunStatusBadge status={run.status} />
          <span className="text-ink-soft">{periodCell(run)}</span>
        </>
      ),
    },
  },
  {
    id: "employeeCount",
    header: "کارمندان",
    headerClassName: "font-sans text-sm font-medium",
    cellClassName: "font-mono",
    cell: (run) => <span data-latin-nums="true">{run.employeeCount}</span>,
    card: { role: "field", label: "کارمندان" },
  },
  {
    id: "netTotal",
    header: "خالص",
    headerClassName: "font-sans text-sm font-medium",
    cellClassName: "font-mono",
    cell: (run) => <span data-latin-nums="true">{money(run.netTotal)}</span>,
    card: { role: "field", label: "خالص" },
  },
  {
    id: "createdBy",
    header: "ایجادکننده",
    headerClassName: "font-sans text-sm font-medium",
    cell: (run) => run.createdBy.name ?? "—",
    card: { role: "field", label: "ایجادکننده" },
  },
];

export function RunTable({ runs }: Props) {
  if (runs.length === 0) {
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
            <tr>
              <td colSpan={6} className="px-3 py-6 text-ink-soft">
                اجرای حقوقی ثبت نشده است.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <ResponsiveTable
      items={runs}
      getRowKey={(run) => run.id}
      getRowHref={(run) => `/admin/payroll/runs/${run.id}`}
      columns={columns}
      tableClassName="w-full text-sm"
      minWidthClassName="min-w-[720px]"
      theadRowClassName="border-b border-ink/15 bg-paper-dim text-start"
      tdClassName="px-3 py-2"
    />
  );
}
