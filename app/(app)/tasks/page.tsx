import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { TasksWorkspace } from "@/components/tasks/tasks-workspace";
import type { TaskDto } from "@/components/tasks/types";
import { SectionHeader } from "@/components/ui/section-header";
import { hasPermission } from "@/lib/auth/permissions/resolve";
import { requireAuth } from "@/lib/auth/session";
import { listMyTasks, type TaskRow } from "@/lib/services/tasks/queries";

export const metadata: Metadata = { title: "کارهای من" };

type PageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

function toDto(task: TaskRow): TaskDto {
  return {
    id: task.id,
    userId: task.userId,
    title: task.title,
    description: task.description,
    dueAt: task.dueAt?.toISOString() ?? null,
    reminderAt: task.reminderAt?.toISOString() ?? null,
    reminderSentAt: task.reminderSentAt?.toISOString() ?? null,
    priority: task.priority,
    status: task.status,
    recurrence: task.recurrence,
    completedAt: task.completedAt?.toISOString() ?? null,
    parentTaskId: task.parentTaskId,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

export default async function TasksPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  const actor = { id: user.id, role: user.role, appRoleId: user.appRoleId };

  if (!(await hasPermission(actor, "tasks.self"))) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const highlight =
    typeof params.highlight === "string" && params.highlight.length > 0
      ? params.highlight
      : null;

  const list = await listMyTasks(actor, { page: 1, pageSize: 50 });
  const tasks = list.items.map(toDto);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="TASKS"
        title="کارهای من"
        dwgNo="TSK-01"
        description="فهرست شخصی — فقط کارهای خودتان"
      />
      <TasksWorkspace initialTasks={tasks} highlightId={highlight} />
    </div>
  );
}
