import type { DeliverySummaryResponse } from "@/lib/services/notifications/deliveries/summary";

type Props = {
  summary: DeliverySummaryResponse;
};

const CELLS: Array<{
  code: string;
  label: string;
  key: keyof Pick<
    DeliverySummaryResponse,
    | "pending"
    | "sending"
    | "sent"
    | "failed"
    | "cancelled"
    | "retryable"
    | "last24h"
    | "last7d"
  >;
}> = [
  { code: "D-01", label: "در صف", key: "pending" },
  { code: "D-02", label: "در حال ارسال", key: "sending" },
  { code: "D-03", label: "ارسال‌شده", key: "sent" },
  { code: "D-04", label: "ناموفق", key: "failed" },
  { code: "D-05", label: "لغوشده", key: "cancelled" },
  { code: "D-06", label: "قابل تلاش مجدد", key: "retryable" },
  { code: "D-07", label: "۲۴ ساعت اخیر", key: "last24h" },
  { code: "D-08", label: "۷ روز اخیر", key: "last7d" },
];

export function DeliveriesSummary({ summary }: Props) {
  return (
    <div className="grid grid-cols-2 border border-ink/20 sm:grid-cols-4 lg:grid-cols-8">
      {CELLS.map((cell) => (
        <div
          key={cell.code}
          className="border-b border-e border-ink/10 p-3 last:border-e-0 sm:[&:nth-child(4n)]:border-e-0 lg:[&:nth-child(4n)]:border-e lg:[&:nth-child(8n)]:border-e-0"
        >
          <p
            className="font-mono text-[10px] text-ink-soft"
            data-latin-nums="true"
          >
            {cell.code}
          </p>
          <p className="mt-1 text-xs text-ink-soft">{cell.label}</p>
          <p
            className="mt-1 text-lg font-semibold text-ink"
            data-latin-nums="true"
          >
            {summary[cell.key].toLocaleString("fa-IR")}
          </p>
        </div>
      ))}
    </div>
  );
}
