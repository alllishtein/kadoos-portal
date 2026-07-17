import { PAYROLL_RUN_STATUS_LABELS_FA } from "@/lib/constants/payroll";

type AdvanceRow = {
  id: string;
  advanceId: string | null;
  employeeNumber: string;
  employeeName: string;
  originalBalance: string | null;
  outstandingBalance: string | null;
  recoveredAmount: string;
  run: {
    runNumber: string;
    status: keyof typeof PAYROLL_RUN_STATUS_LABELS_FA;
    period: { label: string };
  };
};

function amount(value: string | null) {
  return value == null ? "—" : new Intl.NumberFormat("fa-IR").format(Number(value));
}

export function AdvanceRegisterTable({ items }: { items: AdvanceRow[] }) {
  return (
    <div className="overflow-x-auto border border-ink/20">
      <table className="w-full min-w-[900px] text-sm">
        <thead className="bg-paper-dim text-ink-soft">
          <tr>
            <th className="px-3 py-2 text-start font-medium">کارمند</th>
            <th className="px-3 py-2 text-start font-medium">شناسه مساعده</th>
            <th className="px-3 py-2 text-start font-medium">مبلغ اولیه</th>
            <th className="px-3 py-2 text-start font-medium">مانده فعلی</th>
            <th className="px-3 py-2 text-start font-medium">بازیافت</th>
            <th className="px-3 py-2 text-start font-medium">اجرا</th>
            <th className="px-3 py-2 text-start font-medium">دوره</th>
            <th className="px-3 py-2 text-start font-medium">وضعیت</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan={8} className="px-3 py-8 text-center text-ink-soft">
                بازیافت مساعده‌ای یافت نشد.
              </td>
            </tr>
          ) : (
            items.map((row) => (
              <tr key={row.id} className="border-t border-ink/10">
                <td className="px-3 py-2">
                  {row.employeeName} — {row.employeeNumber}
                </td>
                <td className="px-3 py-2 font-mono text-xs" data-latin-nums="true">
                  {row.advanceId ?? "—"}
                </td>
                <td className="px-3 py-2" data-latin-nums="true">
                  {amount(row.originalBalance)}
                </td>
                <td className="px-3 py-2" data-latin-nums="true">
                  {amount(row.outstandingBalance)}
                </td>
                <td className="px-3 py-2 font-medium" data-latin-nums="true">
                  {amount(row.recoveredAmount)}
                </td>
                <td className="px-3 py-2 font-mono text-xs" data-latin-nums="true">
                  {row.run.runNumber}
                </td>
                <td className="px-3 py-2">{row.run.period.label}</td>
                <td className="px-3 py-2">
                  {PAYROLL_RUN_STATUS_LABELS_FA[row.run.status]}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
