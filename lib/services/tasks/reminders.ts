import { prisma } from "@/lib/db/prisma";
import { getDispatchBatchSize } from "@/lib/services/notifications/dispatch/config";

import { notifyTaskReminder } from "./notify";

export type TaskReminderDispatchStats = {
  scanned: number;
  sent: number;
  failed: number;
  skipped: number;
  durationMs: number;
};

/**
 * Scan due PENDING reminders and emit TASK_REMINDER (Option A).
 * Sequential batch — mirrors `processDispatchBatch` concurrency (one-at-a-time).
 *
 * Claim `reminderSentAt` before emit to prevent duplicate cron races; clear the
 * stamp if emit throws so the next tick can retry.
 */
export async function dispatchDueTaskReminders(options?: {
  batchSize?: number;
  now?: Date;
}): Promise<TaskReminderDispatchStats> {
  const started = Date.now();
  const now = options?.now ?? new Date();
  const batchSize = getDispatchBatchSize(options?.batchSize);

  const stats: TaskReminderDispatchStats = {
    scanned: 0,
    sent: 0,
    failed: 0,
    skipped: 0,
    durationMs: 0,
  };

  const due = await prisma.task.findMany({
    where: {
      status: "PENDING",
      reminderAt: { lte: now },
      reminderSentAt: null,
    },
    orderBy: { reminderAt: "asc" },
    take: batchSize,
    select: {
      id: true,
      userId: true,
      title: true,
      dueAt: true,
    },
  });

  stats.scanned = due.length;

  for (const task of due) {
    const claimed = await prisma.task.updateMany({
      where: {
        id: task.id,
        status: "PENDING",
        reminderSentAt: null,
        reminderAt: { lte: now },
      },
      data: { reminderSentAt: now },
    });

    if (claimed.count === 0) {
      stats.skipped += 1;
      continue;
    }

    try {
      await notifyTaskReminder(task);
      stats.sent += 1;
    } catch (error) {
      await prisma.task.updateMany({
        where: { id: task.id, reminderSentAt: now },
        data: { reminderSentAt: null },
      });
      stats.failed += 1;
      console.error(
        `[tasks.reminders] taskId=${task.id} emit failed`,
        error,
      );
    }
  }

  stats.durationMs = Date.now() - started;
  return stats;
}
