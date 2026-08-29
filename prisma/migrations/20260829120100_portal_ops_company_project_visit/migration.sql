-- Columns + backfill (runs after enum values are committed).

ALTER TABLE "Company" ADD COLUMN IF NOT EXISTS "kinds" "CompanyKind"[] NOT NULL DEFAULT ARRAY[]::"CompanyKind"[];

-- Map legacy CONTRACTOR → EXECUTOR on scalar kind
UPDATE "Company" SET "kind" = 'EXECUTOR' WHERE "kind" = 'CONTRACTOR';

-- Backfill kinds from kind when empty
UPDATE "Company"
SET "kinds" = ARRAY["kind"]::"CompanyKind"[]
WHERE cardinality("kinds") = 0;

ALTER TABLE "Project" ADD COLUMN IF NOT EXISTS "referrerName" TEXT;
ALTER TABLE "Project" ADD COLUMN IF NOT EXISTS "approvedAreaM2" DECIMAL(12,2);
ALTER TABLE "Project" ADD COLUMN IF NOT EXISTS "executedAreaM2" DECIMAL(12,2);
ALTER TABLE "Project" ADD COLUMN IF NOT EXISTS "referredAt" TIMESTAMP(3);
ALTER TABLE "Project" ADD COLUMN IF NOT EXISTS "ownerApplicantName" TEXT;

ALTER TABLE "SiteVisit" ADD COLUMN IF NOT EXISTS "disciplines" "VisitDiscipline"[] NOT NULL DEFAULT ARRAY[]::"VisitDiscipline"[];

UPDATE "SiteVisit"
SET "disciplines" = ARRAY["discipline"]::"VisitDiscipline"[]
WHERE cardinality("disciplines") = 0;
