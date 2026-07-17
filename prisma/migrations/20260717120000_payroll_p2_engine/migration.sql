-- CreateEnum
CREATE TYPE "PayrollRunStatus" AS ENUM ('DRAFT', 'GENERATED');

-- CreateEnum
CREATE TYPE "PayrollRunEventType" AS ENUM ('CREATED', 'GENERATED', 'REGENERATED', 'LINE_ADJUSTED', 'NOTES_UPDATED');

-- CreateEnum
CREATE TYPE "PayrollLineItemKind" AS ENUM ('EARNING', 'DEDUCTION', 'ADVANCE_RECOVERY', 'ADJUSTMENT');

-- CreateEnum
CREATE TYPE "PayrollLineItemSource" AS ENUM ('BASE_SALARY', 'COMPENSATION_COMPONENT', 'ADVANCE', 'MANUAL', 'EXTENSION_HOOK');

-- AlterEnum
ALTER TYPE "CompensationComponentType" ADD VALUE 'TAX';
ALTER TYPE "CompensationComponentType" ADD VALUE 'INSURANCE';
ALTER TYPE "CompensationComponentType" ADD VALUE 'OTHER_DEDUCTION';

-- AlterEnum
ALTER TYPE "NotificationCategory" ADD VALUE 'PAYROLL';

-- AlterEnum
ALTER TYPE "NotificationEventKey" ADD VALUE 'PAYROLL_GENERATED';

-- CreateTable
CREATE TABLE "PayrollRun" (
    "id" TEXT NOT NULL,
    "runNumber" TEXT NOT NULL,
    "periodId" TEXT NOT NULL,
    "status" "PayrollRunStatus" NOT NULL DEFAULT 'DRAFT',
    "currency" TEXT NOT NULL DEFAULT 'IRR',
    "employeeCount" INTEGER NOT NULL DEFAULT 0,
    "grossTotal" DECIMAL(18,0) NOT NULL DEFAULT 0,
    "deductionTotal" DECIMAL(18,0) NOT NULL DEFAULT 0,
    "advanceTotal" DECIMAL(18,0) NOT NULL DEFAULT 0,
    "netTotal" DECIMAL(18,0) NOT NULL DEFAULT 0,
    "generatedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PayrollRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollLine" (
    "id" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "employeeId" TEXT NOT NULL,
    "employeeNumber" TEXT NOT NULL,
    "employeeName" TEXT,
    "departmentId" TEXT,
    "compensationProfileId" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'IRR',
    "baseSalary" DECIMAL(18,0) NOT NULL,
    "earningsTotal" DECIMAL(18,0) NOT NULL,
    "deductionsTotal" DECIMAL(18,0) NOT NULL,
    "advanceRecoveryTotal" DECIMAL(18,0) NOT NULL,
    "grossAmount" DECIMAL(18,0) NOT NULL,
    "netAmount" DECIMAL(18,0) NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PayrollLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollLineItem" (
    "id" TEXT NOT NULL,
    "lineId" TEXT NOT NULL,
    "kind" "PayrollLineItemKind" NOT NULL,
    "source" "PayrollLineItemSource" NOT NULL,
    "label" TEXT NOT NULL,
    "amount" DECIMAL(18,0) NOT NULL,
    "isTaxable" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "sourceComponentId" TEXT,
    "sourceAdvanceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PayrollLineItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollRunEvent" (
    "id" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "actorId" TEXT,
    "type" "PayrollRunEventType" NOT NULL,
    "meta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PayrollRunEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PayrollRun_runNumber_key" ON "PayrollRun"("runNumber");

-- CreateIndex
CREATE UNIQUE INDEX "PayrollRun_periodId_key" ON "PayrollRun"("periodId");

-- CreateIndex
CREATE INDEX "PayrollRun_status_idx" ON "PayrollRun"("status");

-- CreateIndex
CREATE INDEX "PayrollRun_createdById_idx" ON "PayrollRun"("createdById");

-- CreateIndex
CREATE INDEX "PayrollRun_generatedAt_idx" ON "PayrollRun"("generatedAt");

-- CreateIndex
CREATE INDEX "PayrollLine_employeeId_idx" ON "PayrollLine"("employeeId");

-- CreateIndex
CREATE INDEX "PayrollLine_runId_idx" ON "PayrollLine"("runId");

-- CreateIndex
CREATE INDEX "PayrollLine_compensationProfileId_idx" ON "PayrollLine"("compensationProfileId");

-- CreateIndex
CREATE UNIQUE INDEX "PayrollLine_runId_employeeId_key" ON "PayrollLine"("runId", "employeeId");

-- CreateIndex
CREATE INDEX "PayrollLineItem_lineId_idx" ON "PayrollLineItem"("lineId");

-- CreateIndex
CREATE INDEX "PayrollLineItem_sourceAdvanceId_idx" ON "PayrollLineItem"("sourceAdvanceId");

-- CreateIndex
CREATE INDEX "PayrollRunEvent_runId_createdAt_idx" ON "PayrollRunEvent"("runId", "createdAt");

-- CreateIndex
CREATE INDEX "PayrollRunEvent_type_idx" ON "PayrollRunEvent"("type");

-- CreateIndex
CREATE INDEX "PayrollRunEvent_actorId_idx" ON "PayrollRunEvent"("actorId");

-- AddForeignKey
ALTER TABLE "PayrollRun" ADD CONSTRAINT "PayrollRun_periodId_fkey" FOREIGN KEY ("periodId") REFERENCES "PayrollPeriod"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollRun" ADD CONSTRAINT "PayrollRun_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollLine" ADD CONSTRAINT "PayrollLine_runId_fkey" FOREIGN KEY ("runId") REFERENCES "PayrollRun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollLine" ADD CONSTRAINT "PayrollLine_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "EmployeeProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollLine" ADD CONSTRAINT "PayrollLine_compensationProfileId_fkey" FOREIGN KEY ("compensationProfileId") REFERENCES "CompensationProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollLineItem" ADD CONSTRAINT "PayrollLineItem_lineId_fkey" FOREIGN KEY ("lineId") REFERENCES "PayrollLine"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollRunEvent" ADD CONSTRAINT "PayrollRunEvent_runId_fkey" FOREIGN KEY ("runId") REFERENCES "PayrollRun"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollRunEvent" ADD CONSTRAINT "PayrollRunEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
