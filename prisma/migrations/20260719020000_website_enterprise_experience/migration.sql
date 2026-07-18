-- Website Sprint 14 — Enterprise Website Experience (additive only)

-- Editorial workflow statuses (additive enum values)
ALTER TYPE "WebsitePublishStatus" ADD VALUE 'IN_REVIEW';
ALTER TYPE "WebsitePublishStatus" ADD VALUE 'APPROVED';

-- Website CMS roles (Website BC only)
CREATE TYPE "WebsiteCmsRole" AS ENUM ('VIEWER', 'EDITOR', 'REVIEWER', 'PUBLISHER', 'WEBSITE_ADMIN');

-- Page / post schedule + i18n
ALTER TABLE "WebsitePage" ADD COLUMN IF NOT EXISTS "translationGroupId" TEXT;
ALTER TABLE "WebsitePage" ADD COLUMN IF NOT EXISTS "expiresAt" TIMESTAMP(3);

ALTER TABLE "WebsitePost" ADD COLUMN IF NOT EXISTS "translationGroupId" TEXT;
ALTER TABLE "WebsitePost" ADD COLUMN IF NOT EXISTS "expiresAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "WebsitePage_translationGroupId_locale_idx" ON "WebsitePage"("translationGroupId", "locale");
CREATE INDEX IF NOT EXISTS "WebsitePage_expiresAt_status_idx" ON "WebsitePage"("expiresAt", "status");
CREATE INDEX IF NOT EXISTS "WebsitePage_scheduledAt_status_idx" ON "WebsitePage"("scheduledAt", "status");

CREATE INDEX IF NOT EXISTS "WebsitePost_translationGroupId_locale_idx" ON "WebsitePost"("translationGroupId", "locale");
CREATE INDEX IF NOT EXISTS "WebsitePost_expiresAt_status_idx" ON "WebsitePost"("expiresAt", "status");
CREATE INDEX IF NOT EXISTS "WebsitePost_scheduledAt_status_idx" ON "WebsitePost"("scheduledAt", "status");

-- Media versioning
ALTER TABLE "WebsiteMedia" ADD COLUMN IF NOT EXISTS "version" INTEGER NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS "WebsiteMediaTag" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteMediaTag_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "WebsiteMediaTag_slug_key" ON "WebsiteMediaTag"("slug");
CREATE INDEX IF NOT EXISTS "WebsiteMediaTag_title_idx" ON "WebsiteMediaTag"("title");

CREATE TABLE IF NOT EXISTS "WebsiteMediaTagOnMedia" (
    "mediaId" TEXT NOT NULL,
    "tagId" TEXT NOT NULL,

    CONSTRAINT "WebsiteMediaTagOnMedia_pkey" PRIMARY KEY ("mediaId","tagId")
);

CREATE INDEX IF NOT EXISTS "WebsiteMediaTagOnMedia_tagId_idx" ON "WebsiteMediaTagOnMedia"("tagId");

ALTER TABLE "WebsiteMediaTagOnMedia"
  DROP CONSTRAINT IF EXISTS "WebsiteMediaTagOnMedia_mediaId_fkey";
ALTER TABLE "WebsiteMediaTagOnMedia"
  ADD CONSTRAINT "WebsiteMediaTagOnMedia_mediaId_fkey"
  FOREIGN KEY ("mediaId") REFERENCES "WebsiteMedia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "WebsiteMediaTagOnMedia"
  DROP CONSTRAINT IF EXISTS "WebsiteMediaTagOnMedia_tagId_fkey";
ALTER TABLE "WebsiteMediaTagOnMedia"
  ADD CONSTRAINT "WebsiteMediaTagOnMedia_tagId_fkey"
  FOREIGN KEY ("tagId") REFERENCES "WebsiteMediaTag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE IF NOT EXISTS "WebsiteMediaVersion" (
    "id" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "filename" TEXT NOT NULL,
    "storagePath" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "note" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebsiteMediaVersion_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "WebsiteMediaVersion_mediaId_version_key" ON "WebsiteMediaVersion"("mediaId", "version");
CREATE INDEX IF NOT EXISTS "WebsiteMediaVersion_mediaId_createdAt_idx" ON "WebsiteMediaVersion"("mediaId", "createdAt");

ALTER TABLE "WebsiteMediaVersion"
  DROP CONSTRAINT IF EXISTS "WebsiteMediaVersion_mediaId_fkey";
ALTER TABLE "WebsiteMediaVersion"
  ADD CONSTRAINT "WebsiteMediaVersion_mediaId_fkey"
  FOREIGN KEY ("mediaId") REFERENCES "WebsiteMedia"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Locales
CREATE TABLE IF NOT EXISTS "WebsiteLocale" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "direction" TEXT NOT NULL DEFAULT 'rtl',
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteLocale_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "WebsiteLocale_code_key" ON "WebsiteLocale"("code");
CREATE INDEX IF NOT EXISTS "WebsiteLocale_isActive_sortOrder_idx" ON "WebsiteLocale"("isActive", "sortOrder");

-- Seed default fa locale (idempotent)
INSERT INTO "WebsiteLocale" ("id", "code", "name", "direction", "isDefault", "isActive", "sortOrder", "createdAt", "updatedAt")
SELECT 'wloc_fa_default', 'fa', 'فارسی', 'rtl', true, true, 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM "WebsiteLocale" WHERE "code" = 'fa');

INSERT INTO "WebsiteLocale" ("id", "code", "name", "direction", "isDefault", "isActive", "sortOrder", "createdAt", "updatedAt")
SELECT 'wloc_en_default', 'en', 'English', 'ltr', false, true, 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM "WebsiteLocale" WHERE "code" = 'en');

-- Website CMS memberships
CREATE TABLE IF NOT EXISTS "WebsiteCmsMembership" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "WebsiteCmsRole" NOT NULL DEFAULT 'EDITOR',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteCmsMembership_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "WebsiteCmsMembership_userId_key" ON "WebsiteCmsMembership"("userId");
CREATE INDEX IF NOT EXISTS "WebsiteCmsMembership_role_isActive_idx" ON "WebsiteCmsMembership"("role", "isActive");
CREATE INDEX IF NOT EXISTS "WebsiteCmsMembership_deletedAt_idx" ON "WebsiteCmsMembership"("deletedAt");
