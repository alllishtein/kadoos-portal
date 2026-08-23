import { prisma } from "@/lib/db/prisma";
import type { Actor } from "@/lib/services/crm/visibility";

import { TeamTasksServiceError } from "./errors";
import { notifyTeamTaskCommentAdded } from "./notify";
import { canCommentOrAttach } from "./permissions";
import { getTeamTask, type TeamTaskRow } from "./queries";

export async function addTeamTaskComment(
  actor: Actor,
  taskId: string,
  body: string,
): Promise<TeamTaskRow> {
  const existing = await getTeamTask(actor, taskId);
  if (!(await canCommentOrAttach(actor, existing))) {
    throw new TeamTasksServiceError("Forbidden", "FORBIDDEN");
  }

  await prisma.teamTaskComment.create({
    data: { taskId, authorId: actor.id, body },
  });

  const author = await prisma.user.findUnique({
    where: { id: actor.id },
    select: { name: true },
  });

  await notifyTeamTaskCommentAdded({
    taskId,
    title: existing.title,
    authorId: actor.id,
    authorName: author?.name ?? "همکار",
    body,
    createdById: existing.createdById,
    assigneeId: existing.assigneeId,
  });

  return getTeamTask(actor, taskId);
}
