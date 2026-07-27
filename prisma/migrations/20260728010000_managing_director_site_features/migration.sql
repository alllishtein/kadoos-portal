-- AlterEnum: customer top role (مدیرعامل)
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'MANAGING_DIRECTOR';

-- CreateTable
CREATE TABLE IF NOT EXISTS "SiteFeatureFlag" (
    "key" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedById" TEXT,

    CONSTRAINT "SiteFeatureFlag_pkey" PRIMARY KEY ("key")
);
