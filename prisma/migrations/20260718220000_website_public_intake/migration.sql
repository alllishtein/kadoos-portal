-- AlterTable
ALTER TABLE "WebsiteFormSubmission" ADD COLUMN IF NOT EXISTS "ticketId" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "WebsiteFormSubmission_ticketId_idx" ON "WebsiteFormSubmission"("ticketId");

-- CreateTable
CREATE TABLE IF NOT EXISTS "WebsiteNewsletterSubscriber" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "locale" TEXT NOT NULL DEFAULT 'fa',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "source" TEXT,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteNewsletterSubscriber_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "WebsiteAnalyticsEvent" (
    "id" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "path" TEXT,
    "label" TEXT,
    "metadata" JSONB,
    "sessionHash" TEXT,
    "ipHash" TEXT,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebsiteAnalyticsEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "WebsiteNewsletterSubscriber_email_key" ON "WebsiteNewsletterSubscriber"("email");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "WebsiteNewsletterSubscriber_isActive_deletedAt_idx" ON "WebsiteNewsletterSubscriber"("isActive", "deletedAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "WebsiteNewsletterSubscriber_createdAt_idx" ON "WebsiteNewsletterSubscriber"("createdAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "WebsiteAnalyticsEvent_eventType_occurredAt_idx" ON "WebsiteAnalyticsEvent"("eventType", "occurredAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "WebsiteAnalyticsEvent_path_occurredAt_idx" ON "WebsiteAnalyticsEvent"("path", "occurredAt");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "WebsiteAnalyticsEvent_sessionHash_occurredAt_idx" ON "WebsiteAnalyticsEvent"("sessionHash", "occurredAt");
