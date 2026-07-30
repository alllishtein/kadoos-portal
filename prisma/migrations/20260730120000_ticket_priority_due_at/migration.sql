-- Ticket SLA foundation: priority + due date
CREATE TYPE "TicketPriority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'URGENT');

ALTER TABLE "Ticket"
  ADD COLUMN "priority" "TicketPriority" NOT NULL DEFAULT 'NORMAL',
  ADD COLUMN "dueAt" TIMESTAMP(3);

CREATE INDEX "Ticket_priority_idx" ON "Ticket"("priority");
CREATE INDEX "Ticket_dueAt_idx" ON "Ticket"("dueAt");
