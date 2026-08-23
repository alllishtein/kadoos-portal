-- Team Tasks ADR-047 — additive enums + assigned-work tables.
-- New NotificationCategory / NotificationEventKey values are not INSERTed here
-- (PG same-tx enum-use rule).

ALTER TYPE "NotificationCategory" ADD VALUE 'TEAM_TASKS';
ALTER TYPE "NotificationEventKey" ADD VALUE 'TEAM_TASK_ASSIGNED';
ALTER TYPE "NotificationEventKey" ADD VALUE 'TEAM_TASK_STATUS_CHANGED';
ALTER TYPE "NotificationEventKey" ADD VALUE 'TEAM_TASK_COMMENT_ADDED';
ALTER TYPE "NotificationEventKey" ADD VALUE 'TEAM_TASK_REMINDER';

CREATE TABLE "TeamTask" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "dueAt" TIMESTAMP(3),
    "reminderAt" TIMESTAMP(3),
    "reminderSentAt" TIMESTAMP(3),
    "priority" "TaskPriority" NOT NULL DEFAULT 'NORMAL',
    "status" "TaskStatus" NOT NULL DEFAULT 'PENDING',
    "recurrence" "TaskRecurrence" NOT NULL DEFAULT 'NONE',
    "completedAt" TIMESTAMP(3),
    "parentTaskId" TEXT,
    "createdById" TEXT NOT NULL,
    "assigneeId" TEXT NOT NULL,
    "departmentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TeamTask_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TeamTaskChecklistItem" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "isDone" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TeamTaskChecklistItem_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TeamTaskComment" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamTaskComment_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TeamTaskFile" (
    "id" TEXT NOT NULL,
    "taskId" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT,
    "sizeBytes" INTEGER NOT NULL,
    "uploadedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TeamTaskFile_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "TeamTask_assigneeId_status_idx" ON "TeamTask"("assigneeId", "status");
CREATE INDEX "TeamTask_createdById_status_idx" ON "TeamTask"("createdById", "status");
CREATE INDEX "TeamTask_departmentId_idx" ON "TeamTask"("departmentId");
CREATE INDEX "TeamTask_dueAt_idx" ON "TeamTask"("dueAt");
CREATE INDEX "TeamTask_reminderAt_idx" ON "TeamTask"("reminderAt");
CREATE INDEX "TeamTask_parentTaskId_idx" ON "TeamTask"("parentTaskId");
CREATE INDEX "TeamTaskChecklistItem_taskId_sortOrder_idx" ON "TeamTaskChecklistItem"("taskId", "sortOrder");
CREATE INDEX "TeamTaskComment_taskId_createdAt_idx" ON "TeamTaskComment"("taskId", "createdAt");
CREATE INDEX "TeamTaskFile_taskId_idx" ON "TeamTaskFile"("taskId");

ALTER TABLE "TeamTask" ADD CONSTRAINT "TeamTask_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TeamTask" ADD CONSTRAINT "TeamTask_assigneeId_fkey" FOREIGN KEY ("assigneeId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TeamTask" ADD CONSTRAINT "TeamTask_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "TeamTask" ADD CONSTRAINT "TeamTask_parentTaskId_fkey" FOREIGN KEY ("parentTaskId") REFERENCES "TeamTask"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "TeamTaskChecklistItem" ADD CONSTRAINT "TeamTaskChecklistItem_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "TeamTask"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TeamTaskComment" ADD CONSTRAINT "TeamTaskComment_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "TeamTask"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TeamTaskComment" ADD CONSTRAINT "TeamTaskComment_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "TeamTaskFile" ADD CONSTRAINT "TeamTaskFile_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "TeamTask"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TeamTaskFile" ADD CONSTRAINT "TeamTaskFile_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
