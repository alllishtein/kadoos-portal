import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TeamTasksServiceError } from "./errors";
import { notifyTeamTaskStatusChanged } from "./notify";
import { assertCanWork } from "./permissions";
import { getTeamTask, type TeamTaskRow } from "./queries";

export async function reopenTeamTask(
  actor: Actor,
  taskId: string,
): Promise<TeamTaskRow> {
  const existing = await getTeamTask(actor, taskId);
  await assertCanWork(actor, existing);

  if (existing.status !== "DONE") {
    throw new TeamTasksServiceError("Only DONE tasks can be reopened", "CONFLICT");
  }

  const completedAt = existing.completedAt ?? new Date();

  await prisma.$transaction(async (tx) => {
    const result = await tx.teamTask.updateMany({
      where: { id: taskId, status: "DONE" },
      data: { status: "PENDING", completedAt: null },
    });
    if (result.count === 0) {
      throw new TeamTasksServiceError("Task not found", "NOT_FOUND");
    }

    await tx.teamTask.deleteMany({
      where: {
        parentTaskId: taskId,
        status: "PENDING",
        createdAt: { gte: new Date(completedAt.getTime() - 1000) },
      },
    });
  });

  await notifyTeamTaskStatusChanged({
    taskId,
    title: existing.title,
    status: "PENDING",
    createdById: existing.createdById,
    actorId: actor.id,
  });

  return getTeamTask(actor, taskId);
}
