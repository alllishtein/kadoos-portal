import Link from "next/link";

import type { CashflowForecastTeaser } from "@/lib/services/financial/forecast";

function money(n: number) {
  return new Intl.NumberFormat("fa-IR").format(n);
}

type Props = {
  teaser: CashflowForecastTeaser;
};

/** Renders Stage 1 `overview.cashflowForecast` — no extra ACL. */
export function CashflowForecastTeaserCard({ teaser }: Props) {
  const cells = [
    {
      code: "CF-T1",
      label: "خالص ۳۰ روز",
      value: money(teaser.next30Net),
    },
    {
      code: "CF-T2",
      label: "خالص سررسید گذشته",
      value: money(teaser.overdueNet),
    },
    {
      code: "CF-T3",
      label: "چک‌های پیش‌رو",
      value: String(teaser.pendingChecksCount),
    },
    {
      code: "CF-T4",
      label: "چک سررسید گذشته",
      value: String(teaser.overdueChecksCount),
    },
  ];

  return (
    <div
      role="group"
      aria-label="پیش‌بینی نقدینگی"
      className="flex flex-col gap-3"
    >
      <div className="grid grid-cols-2 border border-ink/20 sm:grid-cols-4">
        {cells.map((cell) => (
          <div
            key={cell.code}
            className="border-b border-e border-ink/10 p-3 last:border-e-0"
          >
            <p
              className="font-mono text-[10px] text-ink-soft"
              data-latin-nums="true"
            >
              {cell.code}
            </p>
            <p className="mt-1 text-xs text-ink-soft">{cell.label}</p>
            <p className="mt-1 text-lg font-semibold" data-latin-nums="true">
              {cell.value}
            </p>
          </div>
        ))}
      </div>
      {teaser.upcomingPayrollCount != null ? (
        <p className="text-xs text-ink-soft">
          اجرای حقوق در افق:{" "}
          <span className="font-mono" data-latin-nums="true">
            {teaser.upcomingPayrollCount}
          </span>
        </p>
      ) : null}
      <Link
        href={teaser.href}
        className="self-start text-xs underline underline-offset-4"
      >
        پیش‌بینی نقدینگی و تقویم چک
      </Link>
    </div>
  );
}
