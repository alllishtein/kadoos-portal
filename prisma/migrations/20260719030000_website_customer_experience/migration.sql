-- Website Sprint 15 — Customer Experience & Personalization (additive only)

CREATE TABLE "WebsiteAnnouncement" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT,
    "href" TEXT,
    "ctaLabel" TEXT,
    "tone" TEXT NOT NULL DEFAULT 'info',
    "isSticky" BOOLEAN NOT NULL DEFAULT true,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "locale" TEXT NOT NULL DEFAULT 'fa',
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteAnnouncement_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "WebsiteAnnouncement_slug_key" ON "WebsiteAnnouncement"("slug");
CREATE INDEX "WebsiteAnnouncement_isActive_sortOrder_idx" ON "WebsiteAnnouncement"("isActive", "sortOrder");
CREATE INDEX "WebsiteAnnouncement_startsAt_endsAt_idx" ON "WebsiteAnnouncement"("startsAt", "endsAt");
CREATE INDEX "WebsiteAnnouncement_deletedAt_idx" ON "WebsiteAnnouncement"("deletedAt");
CREATE INDEX "WebsiteAnnouncement_locale_isActive_idx" ON "WebsiteAnnouncement"("locale", "isActive");
