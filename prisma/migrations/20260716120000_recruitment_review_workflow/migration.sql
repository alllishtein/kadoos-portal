-- AlterEnum (order matches Prisma schema)
ALTER TYPE "CooperationSubmissionStatus" ADD VALUE 'INTERVIEW' BEFORE 'APPROVED';
ALTER TYPE "CooperationSubmissionStatus" ADD VALUE 'ARCHIVED';

-- CreateEnum
CREATE TYPE "RecruitmentEventType" AS ENUM (
  'STATUS_CHANGED',
  'REVIEWER_ASSIGNED',
  'NOTE_ADDED',
  'NOTE_UPDATED',
  'INTERVIEW_SCHEDULED',
  'INTERVIEW_UPDATED',
  'INTERVIEW_CANCELLED',
  'TICKET_LINKED',
  'PROMOTED_TO_USER'
);

-- AlterTable
ALTER TABLE "CooperationSubmission" ADD COLUMN "assignedReviewerId" TEXT;
ALTER TABLE "CooperationSubmission" ADD COLUMN "promotedUserId" TEXT;

-- CreateTable
CREATE TABLE "RecruitmentEvent" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "actorId" TEXT,
    "type" "RecruitmentEventType" NOT NULL,
    "meta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecruitmentEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecruitmentNote" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RecruitmentNote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecruitmentInterview" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "location" TEXT,
    "notes" TEXT,
    "createdById" TEXT NOT NULL,
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RecruitmentInterview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RecruitmentEvent_submissionId_createdAt_idx" ON "RecruitmentEvent"("submissionId", "createdAt");
CREATE INDEX "RecruitmentEvent_type_idx" ON "RecruitmentEvent"("type");
CREATE INDEX "RecruitmentNote_submissionId_createdAt_idx" ON "RecruitmentNote"("submissionId", "createdAt");
CREATE INDEX "RecruitmentNote_authorId_idx" ON "RecruitmentNote"("authorId");
CREATE INDEX "RecruitmentInterview_submissionId_scheduledAt_idx" ON "RecruitmentInterview"("submissionId", "scheduledAt");
CREATE INDEX "RecruitmentInterview_scheduledAt_idx" ON "RecruitmentInterview"("scheduledAt");
CREATE INDEX "CooperationSubmission_assignedReviewerId_idx" ON "CooperationSubmission"("assignedReviewerId");
CREATE INDEX "CooperationSubmission_status_assignedReviewerId_idx" ON "CooperationSubmission"("status", "assignedReviewerId");

-- AddForeignKey
ALTER TABLE "CooperationSubmission" ADD CONSTRAINT "CooperationSubmission_assignedReviewerId_fkey" FOREIGN KEY ("assignedReviewerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "CooperationSubmission" ADD CONSTRAINT "CooperationSubmission_promotedUserId_fkey" FOREIGN KEY ("promotedUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "RecruitmentEvent" ADD CONSTRAINT "RecruitmentEvent_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "CooperationSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RecruitmentEvent" ADD CONSTRAINT "RecruitmentEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "RecruitmentNote" ADD CONSTRAINT "RecruitmentNote_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "CooperationSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RecruitmentNote" ADD CONSTRAINT "RecruitmentNote_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RecruitmentInterview" ADD CONSTRAINT "RecruitmentInterview_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "CooperationSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RecruitmentInterview" ADD CONSTRAINT "RecruitmentInterview_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
