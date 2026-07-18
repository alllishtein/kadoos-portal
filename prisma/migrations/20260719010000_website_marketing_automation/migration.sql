-- Website Sprint 13 — Marketing automation (additive only)

-- Enums
CREATE TYPE "WebsitePageKind" AS ENUM ('SYSTEM', 'LANDING');
CREATE TYPE "WebsiteLeadStatus" AS ENUM ('NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'WON', 'LOST', 'SPAM');
CREATE TYPE "WebsiteLeadSource" AS ENUM ('CONTACT', 'CONSULTATION', 'NEWSLETTER', 'LANDING_PAGE', 'CAMPAIGN', 'MANUAL');
CREATE TYPE "WebsiteCampaignStatus" AS ENUM ('DRAFT', 'ACTIVE', 'PAUSED', 'ARCHIVED');
CREATE TYPE "WebsiteSeoIssueKind" AS ENUM ('MISSING_META', 'DUPLICATE_TITLE', 'MISSING_ALT', 'BROKEN_LINK', 'NOT_FOUND_404', 'OTHER');

-- Campaigns (before WebsitePage.campaignId FK)
CREATE TABLE "WebsiteCampaign" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "status" "WebsiteCampaignStatus" NOT NULL DEFAULT 'DRAFT',
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    "utmTerm" TEXT,
    "utmContent" TEXT,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteCampaign_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "WebsiteCampaign_slug_key" ON "WebsiteCampaign"("slug");
CREATE INDEX "WebsiteCampaign_status_deletedAt_idx" ON "WebsiteCampaign"("status", "deletedAt");
CREATE INDEX "WebsiteCampaign_utmCampaign_idx" ON "WebsiteCampaign"("utmCampaign");

-- WebsitePage extensions
ALTER TABLE "WebsitePage" ADD COLUMN "pageKind" "WebsitePageKind" NOT NULL DEFAULT 'SYSTEM';
ALTER TABLE "WebsitePage" ADD COLUMN "campaignId" TEXT;

CREATE INDEX "WebsitePage_pageKind_status_idx" ON "WebsitePage"("pageKind", "status");
CREATE INDEX "WebsitePage_campaignId_idx" ON "WebsitePage"("campaignId");

ALTER TABLE "WebsitePage" ADD CONSTRAINT "WebsitePage_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "WebsiteCampaign"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- WebsiteForm extensions
ALTER TABLE "WebsiteForm" ADD COLUMN "thankYouPath" TEXT;
ALTER TABLE "WebsiteForm" ADD COLUMN "webhookUrl" TEXT;
ALTER TABLE "WebsiteForm" ADD COLUMN "createTicket" BOOLEAN NOT NULL DEFAULT false;

-- Newsletter double opt-in / segments
ALTER TABLE "WebsiteNewsletterSubscriber" ADD COLUMN "segment" TEXT;
ALTER TABLE "WebsiteNewsletterSubscriber" ADD COLUMN "confirmToken" TEXT;
ALTER TABLE "WebsiteNewsletterSubscriber" ADD COLUMN "confirmedAt" TIMESTAMP(3);
ALTER TABLE "WebsiteNewsletterSubscriber" ADD COLUMN "unsubscribedAt" TIMESTAMP(3);

CREATE UNIQUE INDEX "WebsiteNewsletterSubscriber_confirmToken_key" ON "WebsiteNewsletterSubscriber"("confirmToken");
CREATE INDEX "WebsiteNewsletterSubscriber_segment_isActive_idx" ON "WebsiteNewsletterSubscriber"("segment", "isActive");
CREATE INDEX "WebsiteNewsletterSubscriber_confirmedAt_idx" ON "WebsiteNewsletterSubscriber"("confirmedAt");

-- Leads
CREATE TABLE "WebsiteLead" (
    "id" TEXT NOT NULL,
    "status" "WebsiteLeadStatus" NOT NULL DEFAULT 'NEW',
    "source" "WebsiteLeadSource" NOT NULL,
    "name" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "company" TEXT,
    "message" TEXT,
    "metadata" JSONB,
    "campaignId" TEXT,
    "pageId" TEXT,
    "formSubmissionId" TEXT,
    "ticketId" TEXT,
    "sessionHash" TEXT,
    "ipHash" TEXT,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteLead_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "WebsiteLead_status_createdAt_idx" ON "WebsiteLead"("status", "createdAt");
CREATE INDEX "WebsiteLead_source_createdAt_idx" ON "WebsiteLead"("source", "createdAt");
CREATE INDEX "WebsiteLead_campaignId_createdAt_idx" ON "WebsiteLead"("campaignId", "createdAt");
CREATE INDEX "WebsiteLead_email_idx" ON "WebsiteLead"("email");
CREATE INDEX "WebsiteLead_deletedAt_idx" ON "WebsiteLead"("deletedAt");
CREATE INDEX "WebsiteLead_ticketId_idx" ON "WebsiteLead"("ticketId");
CREATE INDEX "WebsiteLead_formSubmissionId_idx" ON "WebsiteLead"("formSubmissionId");

ALTER TABLE "WebsiteLead" ADD CONSTRAINT "WebsiteLead_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "WebsiteCampaign"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "WebsiteLead" ADD CONSTRAINT "WebsiteLead_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "WebsitePage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- SEO console
CREATE TABLE "WebsiteSeoIssue" (
    "id" TEXT NOT NULL,
    "kind" "WebsiteSeoIssueKind" NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'warn',
    "path" TEXT,
    "message" TEXT NOT NULL,
    "metadata" JSONB,
    "resolvedAt" TIMESTAMP(3),
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebsiteSeoIssue_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "WebsiteSeoIssue_kind_resolvedAt_idx" ON "WebsiteSeoIssue"("kind", "resolvedAt");
CREATE INDEX "WebsiteSeoIssue_path_idx" ON "WebsiteSeoIssue"("path");
CREATE INDEX "WebsiteSeoIssue_occurredAt_idx" ON "WebsiteSeoIssue"("occurredAt");

CREATE TABLE "WebsiteNotFoundHit" (
    "id" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "hitCount" INTEGER NOT NULL DEFAULT 1,
    "referrer" TEXT,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebsiteNotFoundHit_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "WebsiteNotFoundHit_path_key" ON "WebsiteNotFoundHit"("path");
CREATE INDEX "WebsiteNotFoundHit_lastSeenAt_idx" ON "WebsiteNotFoundHit"("lastSeenAt");
CREATE INDEX "WebsiteNotFoundHit_hitCount_idx" ON "WebsiteNotFoundHit"("hitCount");
