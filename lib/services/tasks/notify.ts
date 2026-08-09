import type { Actor } from "@/lib/services/crm/visibility";
import { emitNotification } from "@/lib/services/notifications/emit";
import { formatPersianDate } from "@/lib/utils/persian-date";

export type TaskReminderNotifyShape = {
  id: string;
  userId: string;
  title: string;
  dueAt: Date | null;
};

/** Planned Tasks UI route (M3); highlight query reserved for list deep-link. */
export function taskReminderHref(taskId: string): string {
  return `/tasks?highlight=${taskId}`;
}

function dueAtLabel(dueAt: Date | null): string {
  if (!dueAt) return "بدون مهلت";
  return formatPersianDate(dueAt);
}

/**
 * Option A emit for a due task reminder.
 * Awaits `emitNotification` (not fire-and-forget) so cron can gate `reminderSentAt`.
 * Recipient is always `task.userId` only — never fan-out / never exclude owner.
 */
export async function notifyTaskReminder(
  task: TaskReminderNotifyShape,
  actor?: Actor | null,
): Promise<{ notificationIds: string[] }> {
  const href = taskReminderHref(task.id);
  const result = await emitNotification({
    recipientUserIds: [task.userId],
    eventKey: "TASK_REMINDER",
    vars: {
      taskTitle: task.title,
      dueAtLabel: dueAtLabel(task.dueAt),
      href,
    },
    entityType: "Task",
    entityId: task.id,
    href,
    actorUserId: actor?.id,
    channels: ["IN_APP", "EMAIL"],
    payload: {
      taskId: task.id,
      dueAt: task.dueAt?.toISOString() ?? null,
    },
  });

  if (result.skipped) {
    throw new Error("TASK_REMINDER emit skipped (validation)");
  }
  if (result.created.length === 0) {
    throw new Error("TASK_REMINDER emit created no notification rows");
  }

  return { notificationIds: result.created };
}
