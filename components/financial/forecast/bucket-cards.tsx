import type { ForecastBucketTotals } from "@/lib/services/financial/forecast/buckets";

const BUCKET_LABELS: Record<ForecastBucketTotals["id"], string> = {
  overdue: "سررسید گذشته",
  d0_30: "۰–۳۰ روز",
  d31_60: "۳۱–۶۰ روز",
  d61_90: "۶۱–۹۰ روز",
};

const BUCKET_CODES: Record<ForecastBucketTotals["id"], string> = {
  overdue: "CF-00",
  d0_30: "CF-30",
  d31_60: "CF-60",
  d61_90: "CF-90",
};

function money(n: number) {
  return new Intl.NumberFormat("fa-IR").format(n);
}

type Props = {
  buckets: ForecastBucketTotals[];
};

export function ForecastBucketCards({ buckets }: Props) {
  return (
    <div className="grid grid-cols-1 border border-ink/20 sm:grid-cols-2 lg:grid-cols-4">
      {buckets.map((bucket) => {
        const isOverdue = bucket.id === "overdue";
        return (
          <div
            key={bucket.id}
            className={`border-b border-e border-ink/10 p-4 last:border-e-0 ${
              isOverdue ? "bg-signal/5" : ""
            }`}
          >
            <p
              className="font-mono text-[10px] text-ink-soft"
              data-latin-nums="true"
            >
              {BUCKET_CODES[bucket.id]}
            </p>
            <p className="mt-1 text-sm font-semibold text-ink">
              {BUCKET_LABELS[bucket.id]}
            </p>
            <dl className="mt-3 space-y-1 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-ink-soft">ورود</dt>
                <dd className="font-mono text-xs" data-latin-nums="true">
                  {money(bucket.inflow)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink-soft">خروج</dt>
                <dd className="font-mono text-xs" data-latin-nums="true">
                  {money(bucket.outflow)}
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-ink/10 pt-1">
                <dt className="text-ink-soft">خالص</dt>
                <dd
                  className={`font-mono text-xs font-semibold ${
                    bucket.net < 0 ? "text-signal" : "text-ink"
                  }`}
                  data-latin-nums="true"
                >
                  {money(bucket.net)}
                </dd>
              </div>
            </dl>
          </div>
        );
      })}
    </div>
  );
}
