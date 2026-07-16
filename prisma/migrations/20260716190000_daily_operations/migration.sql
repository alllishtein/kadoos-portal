-- CreateEnum
CREATE TYPE "FieldMissionStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "MissionParticipantRole" AS ENUM ('LEAD', 'COMPANION');

-- CreateEnum
CREATE TYPE "MissionEventType" AS ENUM ('CREATED', 'UPDATED', 'STATUS_CHANGED', 'PARTICIPANT_ADDED', 'PARTICIPANT_REMOVED', 'COMMENT_ADDED', 'COMMENT_UPDATED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "SiteVisitStatus" AS ENUM ('SCHEDULED', 'IN_PROGRESS', 'REPORTED', 'CLOSED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "SiteVisitEventType" AS ENUM ('CREATED', 'UPDATED', 'STATUS_CHANGED', 'PARTICIPANT_ADDED', 'PARTICIPANT_REMOVED', 'REPORT_ADDED', 'REPORT_UPDATED', 'FILE_ADDED', 'FILE_REMOVED', 'CLOSED', 'CANCELLED');

-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'OPERATIONS_MANAGER';

-- DropForeignKey
ALTER TABLE "SiteVisitReport" DROP CONSTRAINT "SiteVisitReport_projectId_fkey";

-- DropIndex
DROP INDEX "SiteVisitReport_projectId_createdAt_idx";

-- AlterTable
ALTER TABLE "FieldMission" ADD COLUMN     "scheduledAt" TIMESTAMP(3),
ADD COLUMN     "status" "FieldMissionStatus" NOT NULL DEFAULT 'DRAFT',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "departedAt" DROP NOT NULL;

-- AlterTable
ALTER TABLE "SiteVisitReport" DROP COLUMN "discipline",
DROP COLUMN "projectId",
ADD COLUMN     "siteVisitId" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "MissionParticipant" (
    "id" TEXT NOT NULL,
    "missionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "MissionParticipantRole" NOT NULL DEFAULT 'COMPANION',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MissionParticipant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MissionComment" (
    "id" TEXT NOT NULL,
    "missionId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MissionComment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MissionEvent" (
    "id" TEXT NOT NULL,
    "missionId" TEXT NOT NULL,
    "actorId" TEXT,
    "type" "MissionEventType" NOT NULL,
    "meta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MissionEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteVisit" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "discipline" "VisitDiscipline" NOT NULL,
    "status" "SiteVisitStatus" NOT NULL DEFAULT 'SCHEDULED',
    "scheduledAt" TIMESTAMP(3),
    "visitedAt" TIMESTAMP(3),
    "summary" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteVisit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteVisitParticipant" (
    "id" TEXT NOT NULL,
    "siteVisitId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteVisitParticipant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteVisitEvent" (
    "id" TEXT NOT NULL,
    "siteVisitId" TEXT NOT NULL,
    "actorId" TEXT,
    "type" "SiteVisitEventType" NOT NULL,
    "meta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteVisitEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MissionParticipant_userId_idx" ON "MissionParticipant"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "MissionParticipant_missionId_userId_key" ON "MissionParticipant"("missionId", "userId");

-- CreateIndex
CREATE INDEX "MissionComment_missionId_createdAt_idx" ON "MissionComment"("missionId", "createdAt");

-- CreateIndex
CREATE INDEX "MissionComment_authorId_idx" ON "MissionComment"("authorId");

-- CreateIndex
CREATE INDEX "MissionEvent_missionId_createdAt_idx" ON "MissionEvent"("missionId", "createdAt");

-- CreateIndex
CREATE INDEX "MissionEvent_type_idx" ON "MissionEvent"("type");

-- CreateIndex
CREATE INDEX "SiteVisit_projectId_createdAt_idx" ON "SiteVisit"("projectId", "createdAt");

-- CreateIndex
CREATE INDEX "SiteVisit_createdById_idx" ON "SiteVisit"("createdById");

-- CreateIndex
CREATE INDEX "SiteVisit_status_scheduledAt_idx" ON "SiteVisit"("status", "scheduledAt");

-- CreateIndex
CREATE INDEX "SiteVisitParticipant_userId_idx" ON "SiteVisitParticipant"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "SiteVisitParticipant_siteVisitId_userId_key" ON "SiteVisitParticipant"("siteVisitId", "userId");

-- CreateIndex
CREATE INDEX "SiteVisitEvent_siteVisitId_createdAt_idx" ON "SiteVisitEvent"("siteVisitId", "createdAt");

-- CreateIndex
CREATE INDEX "SiteVisitEvent_type_idx" ON "SiteVisitEvent"("type");

-- CreateIndex
CREATE INDEX "FieldMission_status_scheduledAt_idx" ON "FieldMission"("status", "scheduledAt");

-- CreateIndex
CREATE INDEX "FieldMission_companyId_idx" ON "FieldMission"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "SiteVisitReport_siteVisitId_key" ON "SiteVisitReport"("siteVisitId");

-- AddForeignKey
ALTER TABLE "MissionParticipant" ADD CONSTRAINT "MissionParticipant_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "FieldMission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissionParticipant" ADD CONSTRAINT "MissionParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissionComment" ADD CONSTRAINT "MissionComment_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "FieldMission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissionComment" ADD CONSTRAINT "MissionComment_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissionEvent" ADD CONSTRAINT "MissionEvent_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "FieldMission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MissionEvent" ADD CONSTRAINT "MissionEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteVisit" ADD CONSTRAINT "SiteVisit_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteVisit" ADD CONSTRAINT "SiteVisit_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteVisitParticipant" ADD CONSTRAINT "SiteVisitParticipant_siteVisitId_fkey" FOREIGN KEY ("siteVisitId") REFERENCES "SiteVisit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteVisitParticipant" ADD CONSTRAINT "SiteVisitParticipant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteVisitReport" ADD CONSTRAINT "SiteVisitReport_siteVisitId_fkey" FOREIGN KEY ("siteVisitId") REFERENCES "SiteVisit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteVisitEvent" ADD CONSTRAINT "SiteVisitEvent_siteVisitId_fkey" FOREIGN KEY ("siteVisitId") REFERENCES "SiteVisit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SiteVisitEvent" ADD CONSTRAINT "SiteVisitEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

