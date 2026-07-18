-- CreateEnum
CREATE TYPE "WebsitePublishStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "WebsitePostKind" AS ENUM ('BLOG', 'NEWS');

-- CreateEnum
CREATE TYPE "WebsiteMenuLocation" AS ENUM ('HEADER', 'FOOTER', 'FOOTER_COMPANY', 'FOOTER_CONTENT', 'FOOTER_CONNECT');

-- CreateEnum
CREATE TYPE "WebsiteMediaKind" AS ENUM ('IMAGE', 'DOCUMENT', 'VIDEO', 'OTHER');

-- CreateEnum
CREATE TYPE "WebsiteFormKind" AS ENUM ('CONTACT', 'NEWSLETTER', 'INQUIRY', 'CUSTOM');

-- AlterEnum
ALTER TYPE "AuditModule" ADD VALUE 'WEBSITE';

-- CreateTable
CREATE TABLE "WebsitePage" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "WebsitePublishStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "scheduledAt" TIMESTAMP(3),
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsitePage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteSection" (
    "id" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "data" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteAuthor" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "bio" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteAuthor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteCategory" (
    "id" TEXT NOT NULL,
    "kind" "WebsitePostKind" NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteTag" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteTag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsitePost" (
    "id" TEXT NOT NULL,
    "kind" "WebsitePostKind" NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "body" JSONB NOT NULL,
    "status" "WebsitePublishStatus" NOT NULL DEFAULT 'DRAFT',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "publishedAt" TIMESTAMP(3),
    "scheduledAt" TIMESTAMP(3),
    "coverLabel" TEXT,
    "coverMediaId" TEXT,
    "authorId" TEXT,
    "categoryId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsitePost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsitePostTag" (
    "postId" TEXT NOT NULL,
    "tagId" TEXT NOT NULL,

    CONSTRAINT "WebsitePostTag_pkey" PRIMARY KEY ("postId","tagId")
);

-- CreateTable
CREATE TABLE "WebsitePostRelation" (
    "fromPostId" TEXT NOT NULL,
    "toPostId" TEXT NOT NULL,

    CONSTRAINT "WebsitePostRelation_pkey" PRIMARY KEY ("fromPostId","toPostId")
);

-- CreateTable
CREATE TABLE "WebsiteMedia" (
    "id" TEXT NOT NULL,
    "kind" "WebsiteMediaKind" NOT NULL DEFAULT 'IMAGE',
    "filename" TEXT NOT NULL,
    "storagePath" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "altText" TEXT,
    "caption" TEXT,
    "folder" TEXT NOT NULL DEFAULT '/',
    "width" INTEGER,
    "height" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteMenu" (
    "id" TEXT NOT NULL,
    "location" "WebsiteMenuLocation" NOT NULL,
    "title" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteMenu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteMenuItem" (
    "id" TEXT NOT NULL,
    "menuId" TEXT NOT NULL,
    "parentId" TEXT,
    "label" TEXT NOT NULL,
    "href" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isExternal" BOOLEAN NOT NULL DEFAULT false,
    "isVisible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteMenuItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteSeo" (
    "id" TEXT NOT NULL,
    "pageId" TEXT,
    "postId" TEXT,
    "metaTitle" TEXT,
    "metaDescription" TEXT,
    "ogTitle" TEXT,
    "ogDescription" TEXT,
    "twitterTitle" TEXT,
    "twitterDescription" TEXT,
    "canonicalPath" TEXT,
    "robotsIndex" BOOLEAN NOT NULL DEFAULT true,
    "robotsFollow" BOOLEAN NOT NULL DEFAULT true,
    "jsonLd" JSONB,
    "sitemapInclude" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteSeo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteSetting" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteSetting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteRedirect" (
    "id" TEXT NOT NULL,
    "fromPath" TEXT NOT NULL,
    "toPath" TEXT NOT NULL,
    "statusCode" INTEGER NOT NULL DEFAULT 301,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteRedirect_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteForm" (
    "id" TEXT NOT NULL,
    "kind" "WebsiteFormKind" NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "fields" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WebsiteForm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WebsiteRevision" (
    "id" TEXT NOT NULL,
    "pageId" TEXT,
    "postId" TEXT,
    "snapshot" JSONB NOT NULL,
    "note" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WebsiteRevision_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WebsitePage_slug_key" ON "WebsitePage"("slug");

-- CreateIndex
CREATE INDEX "WebsitePage_status_sortOrder_idx" ON "WebsitePage"("status", "sortOrder");

-- CreateIndex
CREATE INDEX "WebsiteSection_pageId_sortOrder_idx" ON "WebsiteSection"("pageId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "WebsiteSection_pageId_key_key" ON "WebsiteSection"("pageId", "key");

-- CreateIndex
CREATE INDEX "WebsiteCategory_kind_sortOrder_idx" ON "WebsiteCategory"("kind", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "WebsiteCategory_kind_slug_key" ON "WebsiteCategory"("kind", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "WebsiteTag_slug_key" ON "WebsiteTag"("slug");

-- CreateIndex
CREATE INDEX "WebsitePost_kind_status_publishedAt_idx" ON "WebsitePost"("kind", "status", "publishedAt");

-- CreateIndex
CREATE INDEX "WebsitePost_featured_status_idx" ON "WebsitePost"("featured", "status");

-- CreateIndex
CREATE INDEX "WebsitePost_authorId_idx" ON "WebsitePost"("authorId");

-- CreateIndex
CREATE INDEX "WebsitePost_categoryId_idx" ON "WebsitePost"("categoryId");

-- CreateIndex
CREATE INDEX "WebsitePost_coverMediaId_idx" ON "WebsitePost"("coverMediaId");

-- CreateIndex
CREATE UNIQUE INDEX "WebsitePost_kind_slug_key" ON "WebsitePost"("kind", "slug");

-- CreateIndex
CREATE INDEX "WebsitePostTag_tagId_idx" ON "WebsitePostTag"("tagId");

-- CreateIndex
CREATE INDEX "WebsitePostRelation_toPostId_idx" ON "WebsitePostRelation"("toPostId");

-- CreateIndex
CREATE INDEX "WebsiteMedia_folder_idx" ON "WebsiteMedia"("folder");

-- CreateIndex
CREATE INDEX "WebsiteMedia_kind_createdAt_idx" ON "WebsiteMedia"("kind", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "WebsiteMenu_location_key" ON "WebsiteMenu"("location");

-- CreateIndex
CREATE INDEX "WebsiteMenuItem_menuId_parentId_sortOrder_idx" ON "WebsiteMenuItem"("menuId", "parentId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "WebsiteSeo_pageId_key" ON "WebsiteSeo"("pageId");

-- CreateIndex
CREATE UNIQUE INDEX "WebsiteSeo_postId_key" ON "WebsiteSeo"("postId");

-- CreateIndex
CREATE UNIQUE INDEX "WebsiteSetting_key_key" ON "WebsiteSetting"("key");

-- CreateIndex
CREATE UNIQUE INDEX "WebsiteRedirect_fromPath_key" ON "WebsiteRedirect"("fromPath");

-- CreateIndex
CREATE INDEX "WebsiteRedirect_isActive_idx" ON "WebsiteRedirect"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "WebsiteForm_slug_key" ON "WebsiteForm"("slug");

-- CreateIndex
CREATE INDEX "WebsiteForm_kind_isActive_idx" ON "WebsiteForm"("kind", "isActive");

-- CreateIndex
CREATE INDEX "WebsiteRevision_pageId_createdAt_idx" ON "WebsiteRevision"("pageId", "createdAt");

-- CreateIndex
CREATE INDEX "WebsiteRevision_postId_createdAt_idx" ON "WebsiteRevision"("postId", "createdAt");

-- AddForeignKey
ALTER TABLE "WebsiteSection" ADD CONSTRAINT "WebsiteSection_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "WebsitePage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebsitePost" ADD CONSTRAINT "WebsitePost_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "WebsiteMedia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebsitePost" ADD CONSTRAINT "WebsitePost_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "WebsiteAuthor"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebsitePost" ADD CONSTRAINT "WebsitePost_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "WebsiteCategory"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebsitePostTag" ADD CONSTRAINT "WebsitePostTag_postId_fkey" FOREIGN KEY ("postId") REFERENCES "WebsitePost"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebsitePostTag" ADD CONSTRAINT "WebsitePostTag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "WebsiteTag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebsitePostRelation" ADD CONSTRAINT "WebsitePostRelation_fromPostId_fkey" FOREIGN KEY ("fromPostId") REFERENCES "WebsitePost"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebsitePostRelation" ADD CONSTRAINT "WebsitePostRelation_toPostId_fkey" FOREIGN KEY ("toPostId") REFERENCES "WebsitePost"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebsiteMenuItem" ADD CONSTRAINT "WebsiteMenuItem_menuId_fkey" FOREIGN KEY ("menuId") REFERENCES "WebsiteMenu"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebsiteMenuItem" ADD CONSTRAINT "WebsiteMenuItem_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "WebsiteMenuItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebsiteSeo" ADD CONSTRAINT "WebsiteSeo_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "WebsitePage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebsiteSeo" ADD CONSTRAINT "WebsiteSeo_postId_fkey" FOREIGN KEY ("postId") REFERENCES "WebsitePost"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebsiteRevision" ADD CONSTRAINT "WebsiteRevision_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "WebsitePage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WebsiteRevision" ADD CONSTRAINT "WebsiteRevision_postId_fkey" FOREIGN KEY ("postId") REFERENCES "WebsitePost"("id") ON DELETE CASCADE ON UPDATE CASCADE;
