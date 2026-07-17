"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { PAYROLL_RUN_STATUS_LABELS_FA } from "@/lib/constants/payroll";

type Props = {
  periodId?: string;
  status?: string;
  periods: Array<{ id: string; label: string; year: number; month: number }>;
};

export function RunFilters({ periodId, status, periods }: Props) {
  const router = useRouter();

  function navigate(next: { periodId?: string; status?: string }) {
    const q = new URLSearchParams();
    const p = next.periodId ?? periodId;
    const s = next.status ?? status;
    if (p) q.set("periodId", p);
    if (s) q.set("status", s);
    const qs = q.toString();
    router.push(qs ? `/admin/payroll/runs?${qs}` : "/admin/payroll/runs");
  }

  return (
    <div className="flex flex-wrap items-end gap-3 border border-ink/15 p-3">
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-soft">دوره</span>
        <select
          className="min-w-48 border border-ink/25 bg-paper px-2 py-1.5"
          value={periodId ?? ""}
          onChange={(e) =>
            navigate({ periodId: e.target.value || undefined, status })
          }
        >
          <option value="">همه دوره‌ها</option>
          {periods.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label} ({p.year}/{String(p.month).padStart(2, "0")})
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="text-ink-soft">وضعیت</span>
        <select
          className="min-w-40 border border-ink/25 bg-paper px-2 py-1.5"
          value={status ?? ""}
          onChange={(e) =>
            navigate({ periodId, status: e.target.value || undefined })
          }
        >
          <option value="">همه</option>
          {(
            Object.keys(PAYROLL_RUN_STATUS_LABELS_FA) as Array<
              keyof typeof PAYROLL_RUN_STATUS_LABELS_FA
            >
          ).map((key) => (
            <option key={key} value={key}>
              {PAYROLL_RUN_STATUS_LABELS_FA[key]}
            </option>
          ))}
        </select>
      </label>
      {periodId || status ? (
        <Link
          href="/admin/payroll/runs"
          className="border border-ink/25 px-3 py-1.5 text-sm hover:bg-paper-dim"
        >
          پاک کردن فیلتر
        </Link>
      ) : null}
    </div>
  );
}
