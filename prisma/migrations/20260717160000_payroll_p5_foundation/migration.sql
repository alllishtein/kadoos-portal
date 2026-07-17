-- AlterEnum
ALTER TYPE "NotificationEventKey" ADD VALUE 'PAYROLL_PAYSLIP_READY';

-- CreateEnum
CREATE TYPE "PayrollAccessEventType" AS ENUM ('PAYSLIP_VIEWED', 'PAYSLIP_DOWNLOADED');

-- CreateTable
CREATE TABLE "PayslipArtifact" (
    "id" TEXT NOT NULL,
    "lineId" TEXT NOT NULL,
    "storagePath" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL DEFAULT 'application/pdf',
    "sizeBytes" INTEGER NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "generatedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PayslipArtifact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollAccessEvent" (
    "id" TEXT NOT NULL,
    "lineId" TEXT NOT NULL,
    "actorId" TEXT,
    "type" "PayrollAccessEventType" NOT NULL,
    "meta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PayrollAccessEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PayslipArtifact_lineId_key" ON "PayslipArtifact"("lineId");

-- CreateIndex
CREATE INDEX "PayslipArtifact_generatedAt_idx" ON "PayslipArtifact"("generatedAt");

-- CreateIndex
CREATE INDEX "PayslipArtifact_generatedById_idx" ON "PayslipArtifact"("generatedById");

-- CreateIndex
CREATE INDEX "PayrollAccessEvent_lineId_createdAt_idx" ON "PayrollAccessEvent"("lineId", "createdAt");

-- CreateIndex
CREATE INDEX "PayrollAccessEvent_actorId_idx" ON "PayrollAccessEvent"("actorId");

-- CreateIndex
CREATE INDEX "PayrollAccessEvent_type_idx" ON "PayrollAccessEvent"("type");

-- AddForeignKey
ALTER TABLE "PayslipArtifact" ADD CONSTRAINT "PayslipArtifact_lineId_fkey" FOREIGN KEY ("lineId") REFERENCES "PayrollLine"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayslipArtifact" ADD CONSTRAINT "PayslipArtifact_generatedById_fkey" FOREIGN KEY ("generatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollAccessEvent" ADD CONSTRAINT "PayrollAccessEvent_lineId_fkey" FOREIGN KEY ("lineId") REFERENCES "PayrollLine"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollAccessEvent" ADD CONSTRAINT "PayrollAccessEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
