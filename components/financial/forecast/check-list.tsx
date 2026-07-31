import Link from "next/link";

import {
  TRANSACTION_TYPE_LABELS_FA,
} from "@/lib/constants/finance";
import type { ForecastBucketId } from "@/lib/services/financial/forecast/buckets";
import type { ForecastCheckLine } from "@/lib/services/financial/forecast";

const BUCKET_LABELS: Record<ForecastBucketId, string> = {
  overdue: "سررسید گذشته",
  d0_30: "۰–۳۰",
  d31_60: "۳۱–۶۰",
  d61_90: "۶۱–۹۰",
};

function money(n: number) {
  return new Intl.NumberFormat("fa-IR").format(n);
}

const dateFmt = new Intl.DateTimeFormat("fa-IR");

type SerializedCheck = Omit<ForecastCheckLine, "checkDueDate"> & {
  checkDueDate: string;
};

type Props = {
  checks: SerializedCheck[];
  /** When set, only show matching bucket (e.g. overdue panel). */
  bucket?: ForecastBucketId;
  title: string;
  emptyLabel: string;
};

export function ForecastCheckList({
  checks,
  bucket,
  title,
  emptyLabel,
}: Props) {
  const rows = bucket
    ? checks.filter((row) => row.bucket === bucket)
    : checks;

  return (
    <section className="border border-ink/20">
      <div className="flex items-center justify-between border-b border-ink/20 bg-paper-dim/60 px-3 py-2">
        <h2 className="text-sm font-semibold">{title}</h2>
        <span className="font-mono text-xs text-ink-soft" data-latin-nums="true">
          {rows.length}
        </span>
      </div>
      {rows.length === 0 ? (
        <p className="px-3 py-5 text-sm text-ink-soft">{emptyLabel}</p>
      ) : (
        <ul className="divide-y divide-ink/10">
          {rows.map((row) => (
            <li key={row.id}>
              <Link
                href={row.href}
                className="grid gap-1 px-3 py-3 hover:bg-paper-dim/40 md:grid-cols-[1fr_auto_auto]"
              >
                <span className="text-sm">
                  <span className="font-mono text-xs" data-latin-nums="true">
                    {row.transactionNumber}
                  </span>
                  {` — ${TRANSACTION_TYPE_LABELS_FA[row.type]}`}
                  {row.companyLabel ? ` — ${row.companyLabel}` : ""}
                </span>
                <span className="text-xs text-ink-soft">
                  {BUCKET_LABELS[row.bucket]} ·{" "}
                  {dateFmt.format(new Date(row.checkDueDate))}
                </span>
                <span
                  className="font-mono text-xs font-semibold"
                  data-latin-nums="true"
                >
                  {money(row.amount)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
