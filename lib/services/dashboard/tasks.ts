import type { Actor } from "@/lib/services/crm/visibility";
import { listDueTodayOrOverdue } from "@/lib/services/tasks/queries";

const TASKS_WIDGET_LIST_LIMIT = 5;

export type DashboardTasksOverviewItem = {
  id: string;
  title: string;
  /** ISO timestamp — always set (query excludes undated tasks). */
  dueAt: string;
};

export type DashboardTasksOverview = {
  /** Count of PENDING tasks due today or overdue (may exceed `items.length`). */
  totalDue: number;
  items: DashboardTasksOverviewItem[];
};

/**
 * Thin dashboard projection — query ownership stays in `lib/services/tasks/`.
 */
export async function getDashboardTasksOverview(
  actor: Actor,
): Promise<DashboardTasksOverview> {
  const { items, total } = await listDueTodayOrOverdue(
    actor,
    TASKS_WIDGET_LIST_LIMIT,
  );

  return {
    totalDue: total,
    items: items.flatMap((task) =>
      task.dueAt
        ? [{ id: task.id, title: task.title, dueAt: task.dueAt.toISOString() }]
        : [],
    ),
  };
}
