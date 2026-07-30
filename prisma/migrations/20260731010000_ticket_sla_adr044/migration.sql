-- ADR-044 Ticket SLA: dueAtSource, slaHoursApplied, slaBreachedAt, department SLA hours,
-- timeline event types, notification event keys.

CREATE TYPE "TicketDueAtSource" AS ENUM ('MANUAL', 'SLA');

ALTER TYPE "TicketEventType" ADD VALUE 'SLA_AT_RISK';
ALTER TYPE "TicketEventType" ADD VALUE 'SLA_BREACHED';
ALTER TYPE "TicketEventType" ADD VALUE 'ESCALATED';

ALTER TYPE "NotificationEventKey" ADD VALUE 'TICKET_SLA_AT_RISK';
ALTER TYPE "NotificationEventKey" ADD VALUE 'TICKET_SLA_BREACHED';

ALTER TABLE "Department" ADD COLUMN "defaultSlaHours" INTEGER;

ALTER TABLE "Ticket" ADD COLUMN "dueAtSource" "TicketDueAtSource",
ADD COLUMN "slaHoursApplied" INTEGER,
ADD COLUMN "slaBreachedAt" TIMESTAMP(3);

CREATE INDEX "Ticket_slaBreachedAt_idx" ON "Ticket"("slaBreachedAt");
