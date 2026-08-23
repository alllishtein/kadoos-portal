import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TeamTasksServiceError } from "./errors";
import { notifyTeamTaskStatusChanged } from "./notify";
import { assertCanManage } from "./permissions";
import { getTeamTask, type TeamTaskRow } from "./queries";

export async function cancelTeamTask(
  actor: Actor,
  taskId: string,
): Promise<TeamTaskRow> {
  const existing = await getTeamTask(actor, taskId);
  await assertCanManage(actor, existing);

  if (existing.status !== "PENDING") {
    throw new TeamTasksServiceError(
      "Only PENDING tasks can be cancelled",
      "CONFLICT",
    );
  }

  const result = await prisma.teamTask.updateMany({
    where: { id: taskId, status: "PENDING" },
    data: { status: "CANCELLED" },
  });
  if (result.count === 0) {
    throw new TeamTasksServiceError("Task not found", "NOT_FOUND");
  }

  await notifyTeamTaskStatusChanged({
    taskId,
    title: existing.title,
    status: "CANCELLED",
    createdById: existing.createdById,
    actorId: actor.id,
  });

  return getTeamTask(actor, taskId);
}
