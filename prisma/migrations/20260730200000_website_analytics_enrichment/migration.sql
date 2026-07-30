-- ADR-043: enrich WebsiteAnalyticsEvent for ERP analytics (additive only)
ALTER TABLE "WebsiteAnalyticsEvent" ADD COLUMN "visitorHash" TEXT;
ALTER TABLE "WebsiteAnalyticsEvent" ADD COLUMN "userAgent" TEXT;
ALTER TABLE "WebsiteAnalyticsEvent" ADD COLUMN "referrer" TEXT;
ALTER TABLE "WebsiteAnalyticsEvent" ADD COLUMN "utmSource" TEXT;
ALTER TABLE "WebsiteAnalyticsEvent" ADD COLUMN "utmMedium" TEXT;
ALTER TABLE "WebsiteAnalyticsEvent" ADD COLUMN "utmCampaign" TEXT;
ALTER TABLE "WebsiteAnalyticsEvent" ADD COLUMN "trafficSource" TEXT;

CREATE INDEX "WebsiteAnalyticsEvent_visitorHash_occurredAt_idx" ON "WebsiteAnalyticsEvent"("visitorHash", "occurredAt");
CREATE INDEX "WebsiteAnalyticsEvent_trafficSource_occurredAt_idx" ON "WebsiteAnalyticsEvent"("trafficSource", "occurredAt");
