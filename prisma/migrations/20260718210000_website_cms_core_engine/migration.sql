-- CreateEnum
CREATE TYPE "WebsiteFormSubmissionStatus" AS ENUM ('NEW', 'READ', 'ARCHIVED');

-- AlterEnum
ALTER TYPE "NotificationEventKey" ADD VALUE 'WEBSITE_CONTENT_PUBLISHED';

-- AlterTable
ALTER TABLE "WebsiteAuthor" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "WebsiteCategory" ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "locale" TEXT NOT NULL DEFAULT 'fa';

-- AlterTable
ALTER TABLE "WebsiteForm" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "WebsiteMedia" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "WebsiteMenu" ADD COLUMN     "locale" TEXT NOT NULL DEFAULT 'fa';

-- AlterTable
ALTER TABLE "WebsiteMenuItem" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "WebsitePage" ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "locale" TEXT NOT NULL DEFAULT 'fa';

-- AlterTable
ALTER TABLE "WebsitePost" ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "locale" TEXT NOT NULL DEFAULT 'fa';

-- AlterTable
ALTER TABLE "WebsiteRedirect" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "WebsiteSeo" ADD COLUMN     "locale" TEXT NOT NULL DEFAULT 'fa';

-- AlterTable
ALTER TABLE "WebsiteTag" ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "locale" TEXT NOT NULL DEFAULT 'fa';

-- CreateTable
CREATE TABLE "WebsiteFormSubmission" (
    "id" TEXT NOT NULL,
    "formId" TEXT NOT NULL,
    "status" "WebsiteFormSubmissionStatus" NOT NULL DEFAULT 'NEW',
    "locale" TEXT NOT NULL DEFAULT 'fa',
    "payload" JSONB NOT NULL,
    "ipHash" TEXT,
    "userAgent" TEXT,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteFormSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "WebsiteFormSubmission_formId_status_createdAt_idx" ON "WebsiteFormSubmission"("formId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "WebsiteFormSubmission_deletedAt_idx" ON "WebsiteFormSubmission"("deletedAt");

-- CreateIndex
CREATE INDEX "WebsiteAuthor_deletedAt_idx" ON "WebsiteAuthor"("deletedAt");

-- CreateIndex
CREATE INDEX "WebsiteCategory_deletedAt_idx" ON "WebsiteCategory"("deletedAt");

-- CreateIndex
CREATE INDEX "WebsiteCategory_locale_idx" ON "WebsiteCategory"("locale");

-- CreateIndex
CREATE INDEX "WebsiteForm_deletedAt_idx" ON "WebsiteForm"("deletedAt");

-- CreateIndex
CREATE INDEX "WebsiteMedia_deletedAt_idx" ON "WebsiteMedia"("deletedAt");

-- CreateIndex
CREATE INDEX "WebsiteMenu_locale_idx" ON "WebsiteMenu"("locale");

-- CreateIndex
CREATE INDEX "WebsiteMenuItem_deletedAt_idx" ON "WebsiteMenuItem"("deletedAt");

-- CreateIndex
CREATE INDEX "WebsitePage_deletedAt_idx" ON "WebsitePage"("deletedAt");

-- CreateIndex
CREATE INDEX "WebsitePage_locale_status_idx" ON "WebsitePage"("locale", "status");

-- CreateIndex
CREATE INDEX "WebsitePost_deletedAt_idx" ON "WebsitePost"("deletedAt");

-- CreateIndex
CREATE INDEX "WebsitePost_locale_kind_status_idx" ON "WebsitePost"("locale", "kind", "status");

-- CreateIndex
CREATE INDEX "WebsiteRedirect_deletedAt_idx" ON "WebsiteRedirect"("deletedAt");

-- CreateIndex
CREATE INDEX "WebsiteSeo_locale_idx" ON "WebsiteSeo"("locale");

-- CreateIndex
CREATE INDEX "WebsiteTag_deletedAt_idx" ON "WebsiteTag"("deletedAt");

-- CreateIndex
CREATE INDEX "WebsiteTag_locale_idx" ON "WebsiteTag"("locale");

-- AddForeignKey
ALTER TABLE "WebsiteFormSubmission" ADD CONSTRAINT "WebsiteFormSubmission_formId_fkey" FOREIGN KEY ("formId") REFERENCES "WebsiteForm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

