"use client";

import Link from "next/link";

import { DatePickerInput } from "@/components/ui/date-picker";
import type { AnalyticsPreset } from "@/lib/services/analytics/types";
import { cn } from "@/lib/utils/cn";

type Props = {
  preset: AnalyticsPreset;
  from?: string;
  to?: string;
};

const PRESETS: Array<{ id: Exclude<AnalyticsPreset, "custom">; label: string }> =
  [
    { id: "today", label: "امروز" },
    { id: "7d", label: "۷ روز" },
    { id: "30d", label: "۳۰ روز" },
  ];

export function AnalyticsRangeFilters({ preset, from, to }: Props) {
  return (
    <div className="flex flex-col gap-3 border border-ink/20 p-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="بازه زمانی">
        {PRESETS.map((item) => {
          const active = preset === item.id;
          return (
            <Link
              key={item.id}
              href={`/admin/analytics?preset=${item.id}`}
              className={cn(
                "border px-3 py-1.5 text-sm transition-colors",
                active
                  ? "border-ink/40 bg-paper-dim font-medium text-ink"
                  : "border-ink/20 text-ink-soft hover:border-ink/30 hover:bg-paper-dim/50",
              )}
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </div>

      <form
        method="get"
        className="grid grid-cols-1 gap-3 border-t border-ink/15 pt-3 md:grid-cols-[1fr_1fr_auto]"
      >
        <input type="hidden" name="preset" value="custom" />
        <label className="flex flex-col gap-1 text-xs text-ink-soft">
          از تاریخ
          <DatePickerInput
            name="from"
            defaultValue={from ?? ""}
            size="sm"
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-ink-soft">
          تا تاریخ
          <DatePickerInput name="to" defaultValue={to ?? ""} size="sm" required />
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            className="h-9 w-full border border-ink/25 bg-paper px-4 text-sm text-ink hover:bg-paper-dim md:w-auto"
          >
            اعمال بازه سفارشی
          </button>
        </div>
      </form>
      <p className="text-[11px] text-ink-soft">
        حداکثر بازه مجاز ۳۶ ماه است (همان سقف گزارش‌های مالی).
      </p>
    </div>
  );
}
