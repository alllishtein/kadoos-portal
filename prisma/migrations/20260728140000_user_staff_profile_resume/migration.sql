-- Self-service staff profile + resume files (ADR-039 extension)
CREATE TYPE "UserProfileFileKind" AS ENUM ('RESUME', 'CERTIFICATE');

CREATE TABLE "UserStaffProfile" (
    "userId" TEXT NOT NULL,
    "bio" VARCHAR(1000),
    "cityArea" VARCHAR(120),
    "tehranDistrict" VARCHAR(8),
    "titleFa" VARCHAR(120),
    "discipline" "Discipline",
    "yearsExperience" INTEGER,
    "licenseCompetence" "LicenseCompetence",
    "licenseGrade" "LicenseGrade",
    "portfolioUrl" VARCHAR(500),
    "workSummary" VARCHAR(2000),
    "specialties" "SpecialtyCode"[] DEFAULT ARRAY[]::"SpecialtyCode"[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserStaffProfile_pkey" PRIMARY KEY ("userId")
);

CREATE TABLE "UserProfileSoftwareSkill" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tool" "SoftwareTool" NOT NULL,
    "proficiency" "Proficiency" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserProfileSoftwareSkill_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "UserProfileFile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" "UserProfileFileKind" NOT NULL,
    "storageKey" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserProfileFile_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "UserProfileSoftwareSkill_userId_tool_key" ON "UserProfileSoftwareSkill"("userId", "tool");
CREATE INDEX "UserProfileSoftwareSkill_userId_idx" ON "UserProfileSoftwareSkill"("userId");
CREATE INDEX "UserProfileFile_userId_kind_idx" ON "UserProfileFile"("userId", "kind");

ALTER TABLE "UserStaffProfile" ADD CONSTRAINT "UserStaffProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserProfileSoftwareSkill" ADD CONSTRAINT "UserProfileSoftwareSkill_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserProfileFile" ADD CONSTRAINT "UserProfileFile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
