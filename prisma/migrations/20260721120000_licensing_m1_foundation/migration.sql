-- CreateEnum
CREATE TYPE "LicensedModule" AS ENUM (
  'DASHBOARD',
  'NOTIFICATIONS',
  'TICKETS',
  'RECRUITMENT',
  'FINANCE',
  'OPERATIONS',
  'PAYROLL',
  'CRM_ADMIN',
  'USER_ADMIN',
  'AUDIT',
  'SEARCH',
  'WEBSITE'
);

-- CreateEnum
CREATE TYPE "LicenseStatus" AS ENUM ('ACTIVE', 'SUPERSEDED', 'EXPIRED', 'INVALID');

-- CreateTable
CREATE TABLE "LicenseRecord" (
    "id" TEXT NOT NULL,
    "licenseKey" TEXT NOT NULL,
    "licenseKeyHash" TEXT NOT NULL,
    "status" "LicenseStatus" NOT NULL DEFAULT 'ACTIVE',
    "customerLabel" TEXT,
    "modules" "LicensedModule"[],
    "tier" TEXT,
    "issuedAt" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3),
    "keyId" TEXT,
    "claimsJson" JSONB NOT NULL,
    "appliedById" TEXT NOT NULL,
    "supersededAt" TIMESTAMP(3),
    "lastVerifiedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LicenseRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LicenseRecord_status_createdAt_idx" ON "LicenseRecord"("status", "createdAt");

-- CreateIndex
CREATE INDEX "LicenseRecord_licenseKeyHash_idx" ON "LicenseRecord"("licenseKeyHash");

-- AddForeignKey
ALTER TABLE "LicenseRecord" ADD CONSTRAINT "LicenseRecord_appliedById_fkey" FOREIGN KEY ("appliedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
