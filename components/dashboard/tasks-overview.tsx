import Link from "next/link";

import { DashboardCard } from "@/components/dashboard/dashboard-card";
import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import type { DashboardTasksOverview } from "@/lib/services/dashboard/tasks";
import { formatPersianDate } from "@/lib/utils/persian-date";

type Props = {
  overview: DashboardTasksOverview;
};

export function TasksOverview({ overview }: Props) {
  return (
    <div
      role="group"
      aria-label="کارهای سررسید امروز"
      className="flex flex-col gap-4"
    >
      <div className="grid grid-cols-1 border border-ink/20 bg-ink/10 sm:grid-cols-2">
        <DashboardCard
          code="TSK-D01"
          label="سررسید امروز / عقب‌افتاده"
          value={overview.totalDue}
          detail={
            overview.totalDue > overview.items.length
              ? `${overview.items.length} مورد از ${overview.totalDue} نمایش داده شده`
              : undefined
          }
        />
        <DashboardCard
          code="TSK-D02"
          label="لیست کامل"
          value="کارهای من"
          detail={
            <Link
              href="/tasks"
              className="underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blueprint"
            >
              رفتن به /tasks
            </Link>
          }
        />
      </div>

      {overview.totalDue === 0 ? (
        <DashboardEmptyState
          title="کاری برای امروز نیست"
          description="هیچ کار سررسید امروز یا عقب‌افتاده‌ای ندارید."
        />
      ) : (
        <ul className="border border-ink/20">
          {overview.items.map((task) => (
            <li key={task.id} className="border-b border-ink/10 last:border-b-0">
              <Link
                href={`/tasks?highlight=${encodeURIComponent(task.id)}`}
                className="block px-4 py-3 transition-colors hover:bg-paper-dim/55 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blueprint"
              >
                <span className="block truncate text-sm font-medium text-ink">
                  {task.title}
                </span>
                <span
                  className="mt-0.5 block text-xs text-ink-soft"
                  data-latin-nums="true"
                >
                  مهلت: {formatPersianDate(task.dueAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
