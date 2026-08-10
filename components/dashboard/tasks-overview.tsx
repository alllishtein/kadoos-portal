import Link from "next/link";

import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { DashboardKpiGrid } from "@/components/dashboard/dashboard-kpi-grid";
import type { DashboardTasksOverview } from "@/lib/services/dashboard/tasks";
import { formatPersianDate } from "@/lib/utils/persian-date";
import { cn } from "@/lib/utils/cn";

type Props = {
  overview: DashboardTasksOverview;
};

export function TasksOverview({ overview }: Props) {
  const hasDue = overview.totalDue > 0;

  return (
    <div
      role="group"
      aria-label="کارهای سررسید امروز"
      className="flex flex-col gap-4"
    >
      <DashboardKpiGrid label="خلاصه کارهای امروز" columns={2}>
        <DashboardCard
          code="TSK-D01"
          label="سررسید امروز / عقب‌افتاده"
          value={overview.totalDue}
          tone={hasDue ? "warning" : "positive"}
          featured
          detail={
            overview.totalDue > overview.items.length
              ? `${overview.items.length} مورد از ${overview.totalDue} نمایش داده شده`
              : hasDue
                ? "نیاز به اقدام امروز"
                : "همه‌چیز به‌روز است"
          }
        />
        <DashboardCard
          code="TSK-D02"
          label="لیست کامل"
          value="کارهای من"
          tone="info"
          detail={
            <Link
              href="/tasks"
              className="underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blueprint"
            >
              رفتن به /tasks
            </Link>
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
                    className="mt-0.5 block text-xs text-ink-soft"
                    data-latin-nums="true"
                  >
                    مهلت: {formatPersianDate(task.dueAt)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
