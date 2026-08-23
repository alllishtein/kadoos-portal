import type { Actor } from "@/lib/services/crm/visibility";
import { getMyDaySnapshot } from "@/lib/services/tasks/queries";
import { taskDueChip, type TaskDueKind } from "@/lib/utils/task-due-chip";

const TASKS_WIDGET_LIST_LIMIT = 5;

export type DashboardTasksOverviewItem = {
  id: string;
  title: string;
  /** ISO timestamp — always set (query excludes undated tasks). */
  dueAt: string;
  dueKind: TaskDueKind;
  dueLabel: string;
};

export type DashboardTasksOverview = {
  /** Count of PENDING tasks due today or overdue (may exceed `items.length`). */
  totalDue: number;
  overdueCount: number;
  todayPendingCount: number;
  completedTodayCount: number;
  items: DashboardTasksOverviewItem[];
};

/**
 * Thin dashboard projection — query ownership stays in `lib/services/tasks/`.
 */
export async function getDashboardTasksOverview(
  actor: Actor,
): Promise<DashboardTasksOverview> {
  const snapshot = await getMyDaySnapshot(actor, TASKS_WIDGET_LIST_LIMIT);

  return {
    totalDue: snapshot.totalDue,
    overdueCount: snapshot.overdueCount,
    todayPendingCount: snapshot.todayPendingCount,
    completedTodayCount: snapshot.completedTodayCount,
    items: snapshot.items.flatMap((task) => {
      if (!task.dueAt) return [];
      const chip = taskDueChip(task.dueAt);
      return [
        {
          id: task.id,
          title: task.title,
          dueAt: task.dueAt.toISOString(),
          dueKind: chip.kind,
          dueLabel: chip.label,
        },
      ];
    }),
  };
}
