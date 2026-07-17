-- AlterEnum
ALTER TYPE "TransactionSource" ADD VALUE 'PAYROLL';

-- AlterEnum
ALTER TYPE "PayrollRunStatus" ADD VALUE 'PAID';

-- AlterEnum
ALTER TYPE "PayrollRunEventType" ADD VALUE 'PAID';

-- AlterEnum
ALTER TYPE "NotificationEventKey" ADD VALUE 'PAYROLL_PAID';

-- AlterTable: PayrollRun paid fields (before FK from Transaction)
ALTER TABLE "PayrollRun" ADD COLUMN "paidAt" TIMESTAMP(3),
ADD COLUMN "paidById" TEXT;

-- Drop full unique on period (replaced by partial unique excluding VOIDED)
DROP INDEX IF EXISTS "PayrollRun_periodId_key";

-- CreateIndex
CREATE INDEX "PayrollRun_periodId_idx" ON "PayrollRun"("periodId");

-- CreateIndex
CREATE INDEX "PayrollRun_paidAt_idx" ON "PayrollRun"("paidAt");

-- CreateIndex
CREATE INDEX "PayrollRun_paidById_idx" ON "PayrollRun"("paidById");

-- Partial unique: at most one non-VOIDED run per period
CREATE UNIQUE INDEX "PayrollRun_periodId_active_key" ON "PayrollRun"("periodId") WHERE status <> 'VOIDED';

-- AddForeignKey
ALTER TABLE "PayrollRun" ADD CONSTRAINT "PayrollRun_paidById_fkey" FOREIGN KEY ("paidById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AlterTable: Transaction → PayrollRun bridge
ALTER TABLE "Transaction" ADD COLUMN "payrollRunId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Transaction_payrollRunId_key" ON "Transaction"("payrollRunId");

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_payrollRunId_fkey" FOREIGN KEY ("payrollRunId") REFERENCES "PayrollRun"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
