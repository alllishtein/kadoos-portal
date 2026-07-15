-- CreateEnum
CREATE TYPE "TicketSource" AS ENUM ('MANUAL', 'SUPPORT', 'RECRUITMENT', 'ACCOUNTING', 'MISSION', 'SITE_VISIT');

-- CreateEnum
CREATE TYPE "TicketEventType" AS ENUM ('CREATED', 'ASSIGNED', 'REASSIGNED', 'STATUS_CHANGED', 'COMMENT_ADDED', 'RESOLVED', 'CLOSED', 'REOPENED', 'DEPARTMENT_CHANGED');

-- AlterTable
ALTER TABLE "Department" ADD COLUMN     "lastAssignedUserId" TEXT;

-- AlterTable
ALTER TABLE "Ticket" ADD COLUMN     "cooperationSubmissionId" TEXT,
ADD COLUMN     "source" "TicketSource" NOT NULL DEFAULT 'MANUAL';

-- CreateTable
CREATE TABLE "TicketEvent" (
    "id" TEXT NOT NULL,
    "ticketId" TEXT NOT NULL,
    "actorId" TEXT,
    "type" "TicketEventType" NOT NULL,
    "meta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TicketEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TicketEvent_ticketId_createdAt_idx" ON "TicketEvent"("ticketId", "createdAt");

-- CreateIndex
CREATE INDEX "TicketEvent_type_idx" ON "TicketEvent"("type");

-- CreateIndex
CREATE INDEX "TicketEvent_actorId_idx" ON "TicketEvent"("actorId");

-- CreateIndex
CREATE INDEX "Department_lastAssignedUserId_idx" ON "Department"("lastAssignedUserId");

-- CreateIndex
CREATE INDEX "Ticket_source_idx" ON "Ticket"("source");

-- CreateIndex
CREATE INDEX "Ticket_cooperationSubmissionId_idx" ON "Ticket"("cooperationSubmissionId");

-- AddForeignKey
ALTER TABLE "Department" ADD CONSTRAINT "Department_lastAssignedUserId_fkey" FOREIGN KEY ("lastAssignedUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ticket" ADD CONSTRAINT "Ticket_cooperationSubmissionId_fkey" FOREIGN KEY ("cooperationSubmissionId") REFERENCES "CooperationSubmission"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TicketEvent" ADD CONSTRAINT "TicketEvent_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "Ticket"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TicketEvent" ADD CONSTRAINT "TicketEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
