-- CreateTable
CREATE TABLE "CooperationSubmissionLicense" (
    "submissionId" TEXT NOT NULL,
    "competence" "LicenseCompetence" NOT NULL,
    "grade" "LicenseGrade",

    CONSTRAINT "CooperationSubmissionLicense_pkey" PRIMARY KEY ("submissionId","competence")
);

-- CreateIndex
CREATE INDEX "CooperationSubmissionLicense_competence_idx" ON "CooperationSubmissionLicense"("competence");

-- AddForeignKey
ALTER TABLE "CooperationSubmissionLicense" ADD CONSTRAINT "CooperationSubmissionLicense_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "CooperationSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill from legacy scalar columns
INSERT INTO "CooperationSubmissionLicense" ("submissionId", "competence", "grade")
SELECT "id", 'DESIGN'::"LicenseCompetence", "licenseGrade"
FROM "CooperationSubmission"
WHERE "licenseCompetence" IN ('DESIGN', 'BOTH') AND "licenseGrade" IS NOT NULL
ON CONFLICT DO NOTHING;

INSERT INTO "CooperationSubmissionLicense" ("submissionId", "competence", "grade")
SELECT "id", 'SUPERVISION'::"LicenseCompetence", "licenseGrade"
FROM "CooperationSubmission"
WHERE "licenseCompetence" IN ('SUPERVISION', 'BOTH') AND "licenseGrade" IS NOT NULL
ON CONFLICT DO NOTHING;
