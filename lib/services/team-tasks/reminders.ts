import { prisma } from "@/lib/db/prisma";
import { getDispatchBatchSize } from "@/lib/services/notifications/dispatch/config";

import { notifyTeamTaskReminder } from "./notify";

export type TeamTaskReminderDispatchStats = {
  scanned: number;
  sent: number;
  failed: number;
  skipped: number;
  durationMs: number;
};

export async function dispatchDueTeamTaskReminders(options?: {
  batchSize?: number;
  now?: Date;
}): Promise<TeamTaskReminderDispatchStats> {
  const started = Date.now();
  const now = options?.now ?? new Date();
  const batchSize = getDispatchBatchSize(options?.batchSize);

  const stats: TeamTaskReminderDispatchStats = {
    scanned: 0,
    sent: 0,
    failed: 0,
    skipped: 0,
    durationMs: 0,
  };

  const due = await prisma.teamTask.findMany({
    where: {
      status: "PENDING",
      reminderAt: { lte: now },
      reminderSentAt: null,
    },
    orderBy: { reminderAt: "asc" },
    take: batchSize,
    select: {
      id: true,
      assigneeId: true,
      title: true,
      dueAt: true,
    },
  });

  stats.scanned = due.length;

  for (const task of due) {
    const claimed = await prisma.teamTask.updateMany({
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
      await notifyTeamTaskReminder(task);
      stats.sent += 1;
    } catch (error) {
      await prisma.teamTask.updateMany({
        where: { id: task.id, reminderSentAt: now },
        data: { reminderSentAt: null },
      });
      stats.failed += 1;
      console.error(`[team-tasks.reminders] taskId=${task.id}`, error);
    }
  }

  stats.durationMs = Date.now() - started;
  return stats;
}
