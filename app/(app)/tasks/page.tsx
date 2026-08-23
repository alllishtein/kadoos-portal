import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { TasksTabs } from "@/components/tasks/tasks-tabs";
import { TasksWorkspace } from "@/components/tasks/tasks-workspace";
import { TeamTasksWorkspace } from "@/components/tasks/team-tasks-workspace";
import type { TeamTaskDto } from "@/components/tasks/team-task-types";
import type { TaskDto } from "@/components/tasks/types";
import { SectionHeader } from "@/components/ui/section-header";
import { hasPermission } from "@/lib/auth/permissions/resolve";
import { requireAuth } from "@/lib/auth/session";
import { isExternalPortalRole } from "@/lib/constants/roles";
import { isSiteFeatureEnabled } from "@/lib/services/site-features";
import { listMyTasks, type TaskRow } from "@/lib/services/tasks/queries";
import { listEligibleTeamTaskAssignees } from "@/lib/services/team-tasks/assignees";
import {
  hasCompanyWideAssign,
  listManagedDepartmentIds,
} from "@/lib/services/team-tasks/permissions";
import { listTeamTasks, type TeamTaskRow } from "@/lib/services/team-tasks/queries";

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
    checklistItems: (task.checklistItems ?? []).map((item) => ({
      id: item.id,
      title: item.title,
      isDone: item.isDone,
      sortOrder: item.sortOrder,
    })),
  };
}

function toTeamDto(
  task: TeamTaskRow,
  caps: { canManage: boolean; canWork: boolean },
): TeamTaskDto {
  return {
    id: task.id,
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
    createdById: task.createdById,
    assigneeId: task.assigneeId,
    departmentId: task.departmentId,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
    createdBy: task.createdBy,
    assignee: task.assignee,
    department: task.department,
    checklistItems: task.checklistItems.map((item) => ({
      id: item.id,
      title: item.title,
      isDone: item.isDone,
      sortOrder: item.sortOrder,
    })),
    comments: task.comments.map((row) => ({
      id: row.id,
      authorId: row.authorId,
      body: row.body,
      createdAt: row.createdAt.toISOString(),
      author: row.author,
    })),
    files: task.files.map((row) => ({
      id: row.id,
      fileName: row.fileName,
      mimeType: row.mimeType,
      sizeBytes: row.sizeBytes,
      createdAt: row.createdAt.toISOString(),
      uploadedBy: row.uploadedBy,
    })),
    canManage: caps.canManage,
    canWork: caps.canWork,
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
  const viewRaw = params.view;
  const view =
    viewRaw === "assignedToMe" || viewRaw === "assignedByMe" ? viewRaw : "all";

  const showTeamTab =
    !isExternalPortalRole(user.role) &&
    (await isSiteFeatureEnabled("team_tasks")) &&
    (await hasPermission(actor, "tasks.team.read"));
  const teamTab = params.tab === "team" && showTeamTab;

  if (teamTab) {
    const [list, assignees, companyWide, managed] = await Promise.all([
      listTeamTasks(actor, { page: 1, pageSize: 50, view }),
      listEligibleTeamTaskAssignees(actor),
      hasCompanyWideAssign(actor),
      listManagedDepartmentIds(actor.id),
    ]);
    const canAssign = (companyWide || managed.length > 0) && assignees.length > 0;
    const tasks = list.items.map((task) =>
      toTeamDto(task, {
        canWork: task.assigneeId === actor.id,
        canManage:
          companyWide ||
          task.createdById === actor.id ||
          Boolean(task.departmentId && managed.includes(task.departmentId)),
      }),
    );

    return (
      <div className="flex flex-col gap-6">
        <SectionHeader
          eyebrow="TASKS"
          title="کارها"
          dwgNo="TSK-01"
          description="کارهای تیمی سازمان — ویرایش فیلدها فقط برای مدیر مربوطه"
        />
        <TasksTabs active="team" />
        <TeamTasksWorkspace
          initialTasks={tasks}
          assignees={assignees}
          canAssign={canAssign}
          view={view}
          highlightId={highlight}
        />
      </div>
    );
  }

  const list = await listMyTasks(actor, { page: 1, pageSize: 50 });
  const tasks = list.items.map(toDto);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        eyebrow="TASKS"
        title={showTeamTab ? "کارها" : "کارهای من"}
        dwgNo="TSK-01"
        description={
          showTeamTab
            ? "فهرست شخصی — فقط کارهای خودتان"
            : "فهرست شخصی — فقط کارهای خودتان"
        }
      />
      {showTeamTab ? <TasksTabs active="personal" /> : null}
      <TasksWorkspace initialTasks={tasks} highlightId={highlight} />
    </div>
  );
}
