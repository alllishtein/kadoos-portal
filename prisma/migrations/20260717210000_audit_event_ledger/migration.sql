-- CreateEnum
CREATE TYPE "AuditModule" AS ENUM (
  'TICKETS',
  'RECRUITMENT',
  'FINANCE',
  'OPERATIONS',
  'PAYROLL',
  'USER_ADMIN',
  'CRM_ADMIN',
  'NOTIFICATIONS',
  'SYSTEM'
);

-- CreateEnum
CREATE TYPE "AuditSensitivity" AS ENUM ('PUBLIC', 'INTERNAL', 'SENSITIVE');

-- CreateTable
CREATE TABLE "AuditEvent" (
    "id" TEXT NOT NULL,
    "module" "AuditModule" NOT NULL,
    "eventType" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "actorId" TEXT,
    "actorName" TEXT,
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "summary" TEXT NOT NULL,
    "searchText" TEXT,
    "metadata" JSONB,
    "sensitivity" "AuditSensitivity" NOT NULL DEFAULT 'INTERNAL',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AuditEvent_occurredAt_idx" ON "AuditEvent"("occurredAt");

-- CreateIndex
CREATE INDEX "AuditEvent_actorId_occurredAt_idx" ON "AuditEvent"("actorId", "occurredAt");

-- CreateIndex
CREATE INDEX "AuditEvent_module_occurredAt_idx" ON "AuditEvent"("module", "occurredAt");

-- CreateIndex
CREATE INDEX "AuditEvent_entityType_entityId_occurredAt_idx" ON "AuditEvent"("entityType", "entityId", "occurredAt");

-- CreateIndex
CREATE INDEX "AuditEvent_sensitivity_occurredAt_idx" ON "AuditEvent"("sensitivity", "occurredAt");

-- AddForeignKey (nullable actor; SetNull on user delete — never cascade-delete audit rows)
ALTER TABLE "AuditEvent" ADD CONSTRAINT "AuditEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
