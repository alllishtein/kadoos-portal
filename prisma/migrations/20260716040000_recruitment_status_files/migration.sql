-- CreateEnum
CREATE TYPE "CooperationSubmissionStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "CooperationSubmissionFileType" AS ENUM ('RESUME', 'CERTIFICATE');

-- AlterTable
ALTER TABLE "CooperationSubmission" ADD COLUMN "status" "CooperationSubmissionStatus" NOT NULL DEFAULT 'DRAFT';
ALTER TABLE "CooperationSubmission" ADD COLUMN "submittedAt" TIMESTAMP(3);

UPDATE "CooperationSubmission"
SET "status" = 'SUBMITTED',
    "submittedAt" = COALESCE("submittedAt", "createdAt");

-- CreateTable
CREATE TABLE "CooperationSubmissionFile" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "type" "CooperationSubmissionFileType" NOT NULL,
    "path" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT,
    "sizeBytes" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CooperationSubmissionFile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CooperationSubmissionFile_submissionId_type_idx" ON "CooperationSubmissionFile"("submissionId", "type");

-- CreateIndex
CREATE INDEX "CooperationSubmission_status_createdAt_idx" ON "CooperationSubmission"("status", "createdAt");

-- CreateIndex
CREATE INDEX "CooperationSubmission_userId_status_idx" ON "CooperationSubmission"("userId", "status");

-- One active draft per user
CREATE UNIQUE INDEX "CooperationSubmission_one_draft_per_user" ON "CooperationSubmission"("userId") WHERE status = 'DRAFT' AND "userId" IS NOT NULL;

-- AddForeignKey
ALTER TABLE "CooperationSubmissionFile" ADD CONSTRAINT "CooperationSubmissionFile_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "CooperationSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;
