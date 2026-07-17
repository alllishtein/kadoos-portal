-- AlterEnum
ALTER TYPE "PayrollRunStatus" ADD VALUE 'IN_REVIEW';
ALTER TYPE "PayrollRunStatus" ADD VALUE 'APPROVED';
ALTER TYPE "PayrollRunStatus" ADD VALUE 'LOCKED';
ALTER TYPE "PayrollRunStatus" ADD VALUE 'VOIDED';

-- AlterEnum
ALTER TYPE "PayrollRunEventType" ADD VALUE 'SUBMITTED_FOR_REVIEW';
ALTER TYPE "PayrollRunEventType" ADD VALUE 'APPROVED';
ALTER TYPE "PayrollRunEventType" ADD VALUE 'REJECTED';
ALTER TYPE "PayrollRunEventType" ADD VALUE 'LOCKED';
ALTER TYPE "PayrollRunEventType" ADD VALUE 'VOIDED';
ALTER TYPE "PayrollRunEventType" ADD VALUE 'REOPENED';

-- AlterTable
ALTER TABLE "PayrollRun" ADD COLUMN     "submittedAt" TIMESTAMP(3),
ADD COLUMN     "approvedAt" TIMESTAMP(3),
ADD COLUMN     "approvedById" TEXT,
ADD COLUMN     "lockedAt" TIMESTAMP(3),
ADD COLUMN     "lockedById" TEXT,
ADD COLUMN     "voidedAt" TIMESTAMP(3),
ADD COLUMN     "voidedById" TEXT,
ADD COLUMN     "rejectionReason" TEXT,
ADD COLUMN     "voidReason" TEXT;

-- CreateIndex
CREATE INDEX "PayrollRun_approvedById_idx" ON "PayrollRun"("approvedById");

-- CreateIndex
CREATE INDEX "PayrollRun_lockedById_idx" ON "PayrollRun"("lockedById");

-- CreateIndex
CREATE INDEX "PayrollRun_voidedById_idx" ON "PayrollRun"("voidedById");

-- AddForeignKey
ALTER TABLE "PayrollRun" ADD CONSTRAINT "PayrollRun_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollRun" ADD CONSTRAINT "PayrollRun_lockedById_fkey" FOREIGN KEY ("lockedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PayrollRun" ADD CONSTRAINT "PayrollRun_voidedById_fkey" FOREIGN KEY ("voidedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
