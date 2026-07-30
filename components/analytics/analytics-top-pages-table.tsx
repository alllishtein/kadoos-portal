import type { AnalyticsBreakdownRow } from "@/lib/services/analytics/types";

type Props = {
  rows: AnalyticsBreakdownRow[];
};

const faNumber = new Intl.NumberFormat("fa-IR");

export function AnalyticsTopPagesTable({ rows }: Props) {
  if (rows.length === 0) {
    return (
      <div className="border border-ink/20 p-4">
        <h3 className="text-sm font-semibold text-ink">صفحات پربازدید</h3>
        <p className="mt-3 text-sm text-ink-soft" role="status">
          در این بازه بازدید صفحه‌ای ثبت نشده است.
        </p>
      </div>
    );
  }

  return (
    <div className="border border-ink/20">
      <div className="border-b border-ink/15 px-4 py-3">
        <h3 className="text-sm font-semibold text-ink">صفحات پربازدید</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[20rem] text-sm">
          <thead className="bg-ink/5 text-ink-soft">
            <tr>
              <th className="px-4 py-2 text-start font-medium">مسیر</th>
              <th className="px-4 py-2 text-start font-medium">بازدید</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-t border-ink/10">
                <td
                  className="px-4 py-2 font-mono text-xs text-ink"
                  data-latin-nums="true"
                >
                  {row.label}
                </td>
                <td className="px-4 py-2 text-ink" data-latin-nums="true">
                  {faNumber.format(row.count)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
