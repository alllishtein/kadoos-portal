import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TasksServiceError } from "./errors";
import { assertTasksAccess } from "./permissions";
import { getMyTask, type TaskRow } from "./queries";

/**
 * Add whole calendar days on the UTC timeline (DB stores UTC).
 * Preserves hour/minute/second — e.g. 2026-08-09T15:30:00.000Z + 1 day
 * → 2026-08-10T15:30:00.000Z. Do not use local timezone arithmetic here;
 * Jalali is display-only via formatPersianDate.
 */
function addUtcDays(date: Date, days: number): Date {
  const next = new Date(date.getTime());
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

/**
 * Next-occurrence date rules for DAILY recurrence (M4):
 * - dueAt set     → newDueAt = dueAt + 1 UTC day (same clock time)
 * - dueAt null    → newDueAt = null (undated DAILY still spawns)
 * - reminderAt + dueAt both set → keep the same ms gap:
 *     newReminderAt = newDueAt + (reminderAt - dueAt)
 *     (= reminderAt + 1 UTC day when due also shifts by 1 day)
 * - reminderAt set, dueAt null → newReminderAt = reminderAt + 1 UTC day
 * - reminderAt null → newReminderAt = null
 * - reminderSentAt always null on the child (fresh reminder claim)
 */
function nextOccurrenceDates(source: {
  dueAt: Date | null;
  reminderAt: Date | null;
}): { dueAt: Date | null; reminderAt: Date | null } {
  const dueAt = source.dueAt ? addUtcDays(source.dueAt, 1) : null;

  let reminderAt: Date | null = null;
  if (source.reminderAt && source.dueAt) {
    const gapMs = source.reminderAt.getTime() - source.dueAt.getTime();
    reminderAt = new Date(dueAt!.getTime() + gapMs);
  } else if (source.reminderAt) {
    reminderAt = addUtcDays(source.reminderAt, 1);
  }

  return { dueAt, reminderAt };
}

/**
 * Marks an owned PENDING task as DONE.
 * When recurrence === DAILY, creates the next PENDING occurrence in the same TX.
 * cancelTask does not spawn — only this path does.
 */
export async function completeTask(
  actor: Actor,
  taskId: string,
): Promise<TaskRow> {
  await assertTasksAccess(actor);
  const existing = await getMyTask(actor, taskId);

  if (existing.status !== "PENDING") {
    throw new TasksServiceError(
      "Only PENDING tasks can be completed",
      "CONFLICT",
    );
  }

  const completedAt = new Date();

  await prisma.$transaction(async (tx) => {
    // Guarded update: only PENDING rows flip — concurrent/idempotent second
    // complete gets count 0 and never reaches create().
    const result = await tx.task.updateMany({
      where: { id: taskId, userId: actor.id, status: "PENDING" },
      data: {
        status: "DONE",
        completedAt,
      },
    });

    if (result.count === 0) {
      throw new TasksServiceError("Task not found", "NOT_FOUND");
    }

    if (existing.recurrence !== "DAILY") {
      return;
    }

    const next = nextOccurrenceDates({
      dueAt: existing.dueAt,
      reminderAt: existing.reminderAt,
    });

    await tx.task.create({
      data: {
        userId: existing.userId,
        title: existing.title,
        description: existing.description,
        priority: existing.priority,
        recurrence: existing.recurrence,
        parentTaskId: existing.id,
        dueAt: next.dueAt,
        reminderAt: next.reminderAt,
        reminderSentAt: null,
        status: "PENDING",
      },
    });
  });

  return getMyTask(actor, taskId);
}
