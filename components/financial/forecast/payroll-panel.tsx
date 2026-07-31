import Link from "next/link";

import { PAYROLL_RUN_STATUS_LABELS_FA } from "@/lib/constants/payroll";
import type { ForecastPayrollLine } from "@/lib/services/financial/forecast";

function money(n: number) {
  return new Intl.NumberFormat("fa-IR").format(n);
}

const dateFmt = new Intl.DateTimeFormat("fa-IR");

type SerializedPayroll = Omit<ForecastPayrollLine, "endDate"> & {
  endDate: string;
};

type Props = {
  payroll: SerializedPayroll[];
};

/** Render only when Stage 1 payroll series is non-null (caller gates). */
export function ForecastPayrollPanel({ payroll }: Props) {
  return (
    <section className="border border-ink/20">
      <div className="flex items-center justify-between border-b border-ink/20 bg-paper-dim/60 px-3 py-2">
        <h2 className="text-sm font-semibold">حقوق و دستمزد پیش‌رو</h2>
        <span className="font-mono text-xs text-ink-soft" data-latin-nums="true">
          {payroll.length}
        </span>
      </div>
      {payroll.length === 0 ? (
        <p className="px-3 py-5 text-sm text-ink-soft">
          اجرای حقوق واجد شرایطی در افق ۹۰ روز نیست.
        </p>
      ) : (
        <ul className="divide-y divide-ink/10">
          {payroll.map((row) => (
            <li key={row.id}>
              <Link
                href={row.href}
                className="grid gap-1 px-3 py-3 hover:bg-paper-dim/40 md:grid-cols-[1fr_auto_auto]"
              >
                <span className="text-sm">
                  <span className="font-mono text-xs" data-latin-nums="true">
                    {row.runNumber}
                  </span>
                  {` — ${row.periodLabel}`}
                </span>
                <span className="text-xs text-ink-soft">
                  {PAYROLL_RUN_STATUS_LABELS_FA[row.status]} ·{" "}
                  {dateFmt.format(new Date(row.endDate))}
                </span>
                <span
                  className="font-mono text-xs font-semibold"
                  data-latin-nums="true"
                >
                  {money(row.netTotal)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
