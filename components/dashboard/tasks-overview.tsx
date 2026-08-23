import Link from "next/link";

import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { DashboardKpiGrid } from "@/components/dashboard/dashboard-kpi-grid";
import type { DashboardTasksOverview } from "@/lib/services/dashboard/tasks";
import { cn } from "@/lib/utils/cn";

type Props = {
  overview: DashboardTasksOverview;
};

function progressPercent(overview: DashboardTasksOverview): number {
  const denom = overview.completedTodayCount + overview.todayPendingCount;
  if (denom === 0) return 0;
  return Math.round((overview.completedTodayCount / denom) * 100);
}

export function TasksOverview({ overview }: Props) {
  const percent = progressPercent(overview);
  const hasDue = overview.totalDue > 0;

  return (
    <div
      role="group"
      aria-label="کارهای امروز"
      className="flex flex-col gap-4"
    >
      <DashboardKpiGrid label="روز من" columns={3}>
        <DashboardCard
          code="TSK-D01"
          label="عقب‌افتاده"
          value={overview.overdueCount}
          tone={overview.overdueCount > 0 ? "warning" : "positive"}
          detail={
            overview.overdueCount > 0 ? "نیاز به اقدام فوری" : "مورد عقب‌افتاده‌ای نیست"
          }
        />
        <DashboardCard
          code="TSK-D02"
          label="سررسید امروز"
          value={overview.todayPendingCount}
          tone={overview.todayPendingCount > 0 ? "emphasis" : "info"}
          detail={`${overview.completedTodayCount} انجام‌شده امروز`}
        />
        <DashboardCard
          code="TSK-D03"
          label="پیشرفت امروز"
          value={`${percent}٪`}
          tone={percent === 100 && overview.completedTodayCount > 0 ? "positive" : "info"}
          detail={
            <div className="flex flex-col gap-2">
              <div
                className="h-1.5 overflow-hidden border border-ink/15 bg-paper-dim"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                aria-label="پیشرفت کارهای امروز"
              >
                <div
                  className="h-full bg-blueprint motion-reduce:transition-none"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <Link
                href="/tasks"
                className="underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blueprint"
              >
                همه کارها
              </Link>
            </div>
          }
        />
      </DashboardKpiGrid>

      {overview.totalDue === 0 ? (
        <DashboardEmptyState
          title="کاری برای امروز نیست"
          description="هیچ کار سررسید امروز یا عقب‌افتاده‌ای ندارید."
        />
      ) : (
        <ul className="divide-y divide-ink/10 border border-ink/12 bg-paper">
          {overview.items.map((task, index) => (
            <li key={task.id}>
              <Link
                href={`/tasks?highlight=${encodeURIComponent(task.id)}`}
                className={cn(
                  "flex items-start gap-3 px-4 py-3 transition-colors hover:bg-signal/[0.05]",
                  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blueprint",
                  "motion-reduce:transition-none",
                )}
              >
                <span
                  className="mt-1 inline-flex size-5 shrink-0 items-center justify-center border border-signal/40 bg-signal/10 font-mono text-[10px] text-signal"
                  data-latin-nums="true"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">
                    {task.title}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 inline-block border px-1.5 py-0.5 text-[10px]",
                      task.dueKind === "overdue"
                        ? "border-signal/40 bg-signal/10 text-signal"
                        : "border-ink/15 bg-paper-dim text-ink-soft",
                    )}
                  >
                    {task.dueLabel}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {hasDue && overview.totalDue > overview.items.length ? (
        <p className="text-xs text-ink-soft" data-latin-nums="true">
          {overview.items.length} مورد از {overview.totalDue} —{" "}
          <Link href="/tasks" className="underline underline-offset-4">
            همه
          </Link>
        </p>
      ) : null}
    </div>
  );
}
