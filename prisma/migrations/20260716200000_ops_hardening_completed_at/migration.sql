-- AlterTable
ALTER TABLE "FieldMission" ADD COLUMN "completedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "FieldMission_completedAt_idx" ON "FieldMission"("completedAt");

-- Backfill completed missions (additive; safe when zero or many rows)
UPDATE "FieldMission"
SET "completedAt" = "updatedAt"
WHERE "status" = 'COMPLETED' AND "completedAt" IS NULL;
